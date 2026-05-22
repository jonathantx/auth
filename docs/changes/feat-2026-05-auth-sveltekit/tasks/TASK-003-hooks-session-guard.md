---
title: "TASK-003 — Hooks de sessão + guard de rota protegida"
type: task
id: TASK-003
slug: auth-sveltekit
spec: ../02-SPEC.md
parallelism: sequential
depends_on: [TASK-002]
status: done
estimated_complexity: small
files_touched:
  - src/hooks.server.ts
  - src/app.d.ts
  - src/routes/(protected)/+layout.server.ts
shared_resources: []
---

# TASK-003 — Hooks de sessão + guard de rota protegida

## Objetivo
Ler a sessão a cada request, expô-la em `event.locals` e barrar acesso não autenticado às rotas protegidas no servidor (sem flash). Serve aos objetivos 2 e 4 do PRD (sessão persistente, proteção de rota).

## Pré-condição
TASK-002 concluída (instância `auth` disponível em `src/lib/server/auth.ts`).

## Escopo (o que fazer)
- `src/hooks.server.ts`: `handle` busca `auth.api.getSession({ headers: event.request.headers })`, popula `event.locals.session`/`event.locals.user` quando houver, e delega ao `svelteKitHandler({ event, resolve, auth, building })`.
- `src/app.d.ts`: tipar `App.Locals` com `session` e `user` (substituindo o placeholder da TASK-001).
- `src/routes/(protected)/+layout.server.ts`: se `!locals.session`, `throw redirect(303, '/login?redirectTo=' + pathname)`. Validar `redirectTo` consumível depois (TASK-004) — aqui só emite o param.

## Restrições
- NÃO criar as telas/páginas — isso é TASK-004 (só o `+layout.server.ts` do grupo protegido entra aqui).
- NÃO alterar `src/lib/server/auth.ts` — pertence à TASK-002.
- NÃO implementar a lógica de consumo do `redirectTo` no login — isso é TASK-004.

## Critérios de aceite
- [x] `hooks.server.ts` busca a sessão e popula `locals.session`/`locals.user` (nulos quando ausente).
- [x] `(protected)/+layout.server.ts` redireciona (303) para `/login?redirectTo=...` no load server-side quando sem sessão — verificação E2E na TASK-004 (precisa da tela de login).
- [x] `App.Locals` tipado via `auth.$Infer.Session` (svelte-check 0 erros).

## DoD
- [x] Critérios de aceite marcados
- [x] Guard implementado server-side; teste E2E (redirect/passa) ocorre no golden path da TASK-004
- [x] Sem TODO temporário
- [x] Segurança: guard no servidor (load), não no client; cookie httpOnly é default do Better Auth
- [x] ADR referenciada: n/a (decisão na SPEC)
- [x] files_touched bate com o diff
- [x] Doc: deferida para /archive
