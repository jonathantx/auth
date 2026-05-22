---
title: "TASK-002 — Instância Better Auth + SQLite + migração"
type: task
id: TASK-002
slug: auth-sveltekit
spec: ../02-SPEC.md
parallelism: sequential
depends_on: [TASK-001]
status: done
estimated_complexity: medium
files_touched:
  - src/lib/server/auth.ts
  - src/lib/auth-client.ts
  - src/lib/schemas/auth.ts
  - scripts/migrate.ts
  - package.json
shared_resources:
  - package.json
  - schema do banco (migração Better Auth)
---

# TASK-002 — Instância Better Auth + SQLite + migração

## Objetivo
Configurar o núcleo de autenticação: instância Better Auth com `better-sqlite3`, client reativo, schemas Zod compartilhados e a migração idempotente do schema. Materializa ADR-001. Serve aos objetivos 1, 2, 6 do PRD (cadastro, login persistente, persistência em SQLite).

## Pré-condição
TASK-001 concluída (app SvelteKit + npm run prontos).

## Escopo (o que fazer)
- `src/lib/server/auth.ts`: `betterAuth({...})` com `database: new Database(env.DATABASE_PATH)`, `emailAndPassword: { enabled: true, minPasswordLength: 8 }`, `baseURL`, `secret` de env, `plugins: [sveltekitCookies(getRequestEvent)]` (último do array). Aplicar `PRAGMA journal_mode=WAL` e `PRAGMA busy_timeout=5000` na conexão.
- `src/lib/auth-client.ts`: `createAuthClient()` de `better-auth/svelte`.
- `src/lib/schemas/auth.ts`: `signUpSchema` (name, email, password ≥ 8) e `signInSchema` (Zod), reusáveis client/server.
- `scripts/migrate.ts` (ou script equivalente no `package.json`): roda a CLI de migração do Better Auth de forma idempotente sobre o SQLite, criando `user`/`session`/`account`/`verification`. Adicionar script `npm run migrate` no `package.json`.

## Restrições
- NÃO criar `hooks.server.ts` nem o guard — isso é TASK-003.
- NÃO criar telas — isso é TASK-004.
- NÃO escrever Dockerfile/compose — isso é TASK-005.
- NÃO ativar verificação de email, reset de senha, MFA ou rate limit (fora de escopo).

## Critérios de aceite
- [x] `npm run migrate` cria as tabelas num SQLite vazio e é idempotente (2ª execução: "nada a fazer").
- [x] `auth` exporta a instância Better Auth (api getSession/signUpEmail/signInEmail/signOut disponíveis).
- [x] Schemas Zod validam email malformado e senha < 8.
- [x] WAL e busy_timeout aplicados (PRAGMA journal_mode=wal confirmado).
- [x] Segredo e caminho do banco lidos de env, nunca hardcoded.

## DoD
- [x] Critérios de aceite marcados
- [x] Migração testada em banco isolado (.tmp-migrate-test.sqlite, removido após teste) — tabelas account/session/user/verification
- [x] Sem TODO temporário
- [x] Segurança: hash via Better Auth (sem cripto caseira); segredo em env; sem log de credenciais
- [x] ADR referenciada: ADR-001
- [x] files_touched bate com o diff
- [x] Doc: deferida para /archive

## Nota de implementação
`scripts/migrate.ts` reconstrói a config mínima a partir de `process.env` (sem o plugin `sveltekitCookies`, que depende de `$app/server`), para rodar como Node puro no entrypoint do Docker e em CI, fora do bundler do Vite. Usa `getMigrations`/`runMigrations` (Kysely interno) — idempotente.
