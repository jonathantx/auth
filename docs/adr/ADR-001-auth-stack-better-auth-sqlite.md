---
title: "ADR-001 - Stack de autenticacao: Better Auth + better-sqlite3"
description: "Decisao sobre framework de autenticacao e persistencia SQLite do app."
---

# ADR-001 — Stack de autenticação: Better Auth + better-sqlite3

**Status:** Aceito
**Data:** 2026-05-21
**Contexto:** Feature auth-sveltekit (docs/changes/feat-2026-05-auth-sveltekit)

## Contexto
O app SvelteKit precisa de uma base de autenticação (cadastro, login, logout, sessão persistente, proteção de rota). É greenfield: não há código de auth anterior. A constitution exige registrar decisões sensíveis de segurança em ADR. Era preciso escolher (a) o framework de auth e (b) o driver de persistência sobre SQLite.

## Decisão
- **Framework:** **Better Auth** (`better-auth`), self-hosted, TypeScript-first, com integração oficial e madura para SvelteKit (`svelteKitHandler` em `hooks.server.ts`, client reativo `better-auth/svelte`, plugin `sveltekitCookies`).
- **Driver de persistência:** **`better-sqlite3` direto** (`new Database(...)`), que a doc oficial marca como "Recommended" — sem ORM intermediário (Drizzle/Kysely), pela menor fricção num projeto pessoal.
- **Schema:** gerado/migrado via CLI do Better Auth (`generate`/`migrate`) — tabelas `user`, `session`, `account`, `verification`.
- **Hash de senha:** padrão do Better Auth (não implementar criptografia caseira).

## Alternativas consideradas
- **Auth.js / `@auth/sveltekit`:** maduro, mas opinativo e mais voltado a OAuth; mais atrito para email/senha self-hosted com SQLite.
- **Lucia:** descontinuado como pacote (v3 deprecada ~mar/2025; hoje é material de aprendizado) — descartado para trabalho novo.
- **Clerk / Supabase Auth:** auth gerenciado (SaaS). Clerk é vendor-hosted e custa por MAU; Supabase é Postgres/hosted-centric — ambos conflitam com a meta "SQLite self-hosted em Docker".
- **Drizzle/Kysely como adapter:** suportados, porém opcionais; adicionam camada e setup sem ganho neste escopo. Reavaliar se o app crescer e precisar de queries de negócio tipadas.

## Consequências
**Positivas:**
- Setup mínimo, email/senha + sessão prontos, self-hosted e grátis.
- API alinhada a SvelteKit/Svelte 5 com docs atuais.

**Negativas:**
- `better-sqlite3` é módulo nativo (node-gyp) — exige cuidado com build em Docker (binário casa com a arch do container) e Node LTS estável.
- SQLite tem escrita single-writer; não escala para alta concorrência (irrelevante neste escopo).
- Sem ORM, queries de negócio futuras serão SQL manual ou exigirão adicionar Drizzle depois.

**Mitigações:**
- `npm/pnpm install` + rebuild de `better-sqlite3` dentro da imagem; não fazer bind-mount de `node_modules`; fixar Node 22 LTS.
- Habilitar `PRAGMA journal_mode=WAL` e `busy_timeout` na conexão.
