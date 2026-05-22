---
title: Arquitetura
description: Como a autenticação está estruturada no app SvelteKit — sessão, guard e persistência.
---

# Arquitetura

Esta página explica como a autenticação está estruturada no app, introduzida pela feature [auth-sveltekit](../changes/feat-2026-05-auth-sveltekit/README.md). As decisões de stack estão registradas em [ADR-001](../adr/ADR-001-auth-stack-better-auth-sqlite.md) (Better Auth + better-sqlite3) e [ADR-002](../adr/ADR-002-sqlite-docker-volume.md) (Docker + volume).

## Componentes

- **`src/lib/server/db.ts`** — conexão `better-sqlite3` única e compartilhada (WAL, `busy_timeout`, `foreign_keys = ON`), criada lazy via `getDb()` no primeiro uso em runtime (não no build). É a conexão usada tanto pelo Better Auth quanto pelas queries da aplicação ([ADR-004](../adr/ADR-004-shared-db-connection.md)).
- **`src/lib/server/auth.ts`** — instância `betterAuth({...})` consumindo a conexão de `db.ts`, com email/senha (`minPasswordLength: 8`) e o plugin `sveltekitCookies`. Inicialização lazy (via Proxy) para não exigir o secret durante o `vite build`. Nota: o Better Auth detecta o adapter pelo tipo concreto da conexão, por isso `db.ts` entrega uma instância real (não um Proxy).
- **`src/hooks.server.ts`** — a cada request, lê a sessão (`auth.api.getSession`), popula `event.locals.session`/`event.locals.user`, e delega ao `svelteKitHandler` (que também monta `/api/auth/*`).
- **`src/routes/(protected)/+layout.server.ts`** — guard server-side: sem sessão, redireciona para `/login` antes de renderizar (sem flash de conteúdo protegido).
- **`src/lib/schemas/auth.ts`** — schemas Zod compartilhados client/server (validação dupla; o cliente é bypassável).
- **`src/lib/server/redirect.ts`** — `safeRedirectTo()` valida que o `redirectTo` é um path interno (anti open-redirect).
- **Persistência** — tabelas padrão do Better Auth (`user`, `session`, `account`, `verification`) num arquivo SQLite. Em Docker, o arquivo vive num named volume.

## Funcionalidades de produto

A primeira funcionalidade sobre a base de auth é a **Todo List** (feature [todo-list](../changes/feat-2026-05-todo-list/README.md)), que estabelece o padrão para módulos de domínio futuros:

- **`src/routes/(protected)/+layout.svelte`** — sidebar de navegação persistente da área logada; estrutura preparada para receber novos módulos.
- **`src/lib/server/todos.ts`** — repositório com prepared statements; toda query filtra por `userId` (vindo de `locals.user.id`, nunca de input) — o ponto único de isolamento por usuário.
- **`src/lib/schemas/todo.ts`** — schemas Zod (validação server-side) e tipos compartilhados com a UI.
- **Tabela `todo`** — tabela de domínio custom, fora do schema gerenciado pelo Better Auth. Migrada por SQL idempotente em `scripts/migrate-todos.ts` ([ADR-003](../adr/ADR-003-custom-table-migration.md)), com FK `userId → user.id ON DELETE CASCADE` ([ADR-005](../adr/ADR-005-todo-cascade-delete.md)) — apaga as tarefas junto com a conta (LGPD).

Padrão para tabelas/módulos de domínio: schema custom via `migrate-*.ts` encadeado no `migrate` → repositório server-only com isolamento por `userId` → rota em `(protected)` com form actions validadas por Zod.

## Fluxo de autenticação

```mermaid
sequenceDiagram
    actor U as Visitante
    participant SK as SvelteKit (hooks + actions)
    participant BA as Better Auth
    participant DB as SQLite

    U->>SK: POST /signup (name, email, senha)
    SK->>SK: valida com Zod (signUpSchema)
    SK->>BA: signUpEmail
    BA->>DB: cria user + account (hash da senha)
    BA-->>SK: Set-Cookie (sessão)
    SK-->>U: redirect /dashboard

    Note over U,SK: visita futura
    U->>SK: GET /dashboard (com cookie)
    SK->>BA: getSession(headers) [em hooks.server.ts]
    BA->>DB: busca sessão
    BA-->>SK: session + user
    SK->>SK: locals.session preenchido → guard passa
    SK-->>U: dashboard renderizada

    Note over U,SK: sem sessão
    U->>SK: GET /dashboard (sem cookie)
    SK->>SK: locals.session nulo → guard barra
    SK-->>U: redirect 303 /login?redirectTo=/dashboard
```

## Decisões estruturais

- **Guard no servidor, não no client** — resolve o acesso no `load` server-side, eliminando o flash de conteúdo protegido.
- **Sessão lida uma vez por request** no `hooks.server.ts` e exposta via `locals`, que todos os loads consomem.
- **Mensagem de erro genérica** no login (anti-enumeration) — não distingue email inexistente de senha errada.
- **Validação dupla** (Zod no client e re-validação no server), porque o cliente é bypassável.
- **Migração idempotente** no bootstrap do container, antes de servir o primeiro request.
