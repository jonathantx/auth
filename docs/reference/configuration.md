---
title: Configuração
description: Variáveis de ambiente e scripts npm do app de autenticação.
---

# Configuração

Referência das variáveis de ambiente e scripts npm, introduzidas pela feature [auth-sveltekit](../changes/feat-2026-05-auth-sveltekit/README.md). Veja `.env.example` na raiz para o template.

## Variáveis de ambiente

| Variável | Obrigatória | Default (dev) | Descrição |
|---|---|---|---|
| `BETTER_AUTH_SECRET` | sim | — | Segredo do Better Auth. Gere com `openssl rand -hex 32` ou `npx @better-auth/cli@latest secret`. Nunca commitado (`.env` está no `.gitignore`). |
| `BETTER_AUTH_URL` | sim | `http://localhost:5173` | URL base / origin da app. **Deve casar com a porta servida**, senão o adapter-node rejeita POSTs de form com `403` (checagem de origin/CSRF). Dev: `http://localhost:5173`; Docker: `http://localhost:3000`; produção: a URL pública real. |
| `DATABASE_PATH` | não | `./auth.sqlite` | Caminho do arquivo SQLite. No Docker é sobrescrito para `/data/auth.sqlite` (montado em named volume). |

## Scripts npm

| Script | Comando | Descrição |
|---|---|---|
| `dev` | `vite dev` | Servidor de desenvolvimento (porta 5173). |
| `build` | `vite build` | Build de produção (adapter-node gera `build/`). |
| `preview` / `start` | `node build` | Roda o build de produção como servidor Node. |
| `check` | `svelte-kit sync && svelte-check` | Type-check do projeto. |
| `migrate` | `… migrate.ts && … migrate-todos.ts` | Migração idempotente do schema. Primeiro o Better Auth (cria `user`, `session`, `account`, `verification`), depois a tabela custom `todo` (`scripts/migrate-todos.ts`). Rodar uma vez antes do primeiro uso em dev; no Docker roda automaticamente no start. |
