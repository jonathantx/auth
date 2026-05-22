---
title: "Sistema de autenticação com SvelteKit"
type: change
kind: feature
slug: auth-sveltekit
status: delivered
external_id: null
created: 2026-05-21
delivered_at: 2026-05-22
---

# Sistema de autenticação com SvelteKit

> Cadastro, login, logout, proteção de rota e dashboard autenticada, com sessão persistente e dados em SQLite via Docker.

## Estado
✅ Entregue em 2026-05-22 · branch `feat/auth-sveltekit`

## Sumário
Primeira aplicação executável do projeto: um app SvelteKit (Svelte 5) com autenticação completa por email/senha via Better Auth. O usuário se cadastra, faz login com sessão persistente por cookie, acessa uma dashboard protegida e faz logout. As rotas protegidas têm guard server-side (sem flash de conteúdo). A persistência roda em SQLite via `better-sqlite3`, com os dados sobrevivendo a reinícios do container graças a um named volume Docker. A UI usa shadcn-svelte + Tailwind, com validação Zod compartilhada client/server.

## Artefatos
- 📋 [PRD](./01-PRD.md) — aprovado em 2026-05-21
- 📐 [SPEC](./02-SPEC.md) — validada em 2026-05-21
- 🗺️ [Plano de execução](./03-PLAN-EXEC.md) — DAG em 4 lotes
- 🏛️ ADRs:
  - [ADR-001](../../adr/ADR-001-auth-stack-better-auth-sqlite.md) — stack de auth (Better Auth + better-sqlite3)
  - [ADR-002](../../adr/ADR-002-sqlite-docker-volume.md) — topologia Docker do SQLite

## Tasks executadas
| Task | Complexidade | Status |
|---|---|---|
| [TASK-001 — scaffold SvelteKit + Tailwind + shadcn](./tasks/TASK-001-scaffold-svelte-ui.md) | sequential | ✅ |
| [TASK-002 — Better Auth + SQLite + migração](./tasks/TASK-002-auth-core-sqlite.md) | sequential (←001) | ✅ |
| [TASK-003 — hooks de sessão + guard](./tasks/TASK-003-hooks-session-guard.md) | sequential (←002) | ✅ |
| [TASK-004 — telas login/signup/dashboard](./tasks/TASK-004-auth-screens.md) | sequential (←003) | ✅ |
| [TASK-005 — Docker + volume persistente](./tasks/TASK-005-docker-app.md) | parallel (←002) | ✅ |

## Mudanças de stack
Greenfield — toda a stack do app foi introduzida nesta change:
- **App:** SvelteKit (Svelte 5) + `@sveltejs/adapter-node`, TypeScript, Vite 6, npm, Node 22 LTS.
- **Auth:** `better-auth` (email/senha, sessão por cookie).
- **Persistência:** `better-sqlite3` direto (sem ORM), WAL + `busy_timeout=5000`.
- **UI:** shadcn-svelte (button, input, label, card, alert) + Tailwind 4 + `@lucide/svelte`.
- **Validação:** Zod 4 (fixado via `overrides` — Better Auth exige `.meta`, que só existe no Zod 4).
- **Infra:** `Dockerfile.app` (multi-stage Node 22-slim) + `docker-compose.app.yml` (named volume `auth_data`).

## Configuração pós-deploy
1. Definir `BETTER_AUTH_SECRET` no ambiente (`openssl rand -hex 32` ou `npx @better-auth/cli@latest secret`).
2. Definir `BETTER_AUTH_URL` coerente com a origem servida (CSRF do adapter-node): `http://localhost:5173` em dev, `http://localhost:3000` no Docker, ou a URL pública real em produção.
3. A migração do schema roda automaticamente no start do container (idempotente) — em dev local, rodar `npm run migrate` uma vez antes do primeiro signup.

## Como reverter (rollback)
Feature greenfield isolada na branch `feat/auth-sveltekit`. Não há código legado entrelaçado, então:
- **Antes do merge:** descartar a branch.
- **Depois do merge:** `git revert -m 1 <merge>` remove todos os arquivos do app.
- **Dados:** o único dado é o SQLite local de contas de teste — sem PII nem usuários reais. Reset = apagar o `.sqlite` ou `docker compose -f docker-compose.app.yml down -v`. Sem feature flag (a feature é o app inteiro).

## Limitações conhecidas
Não-objetivos da feature (deixados para iterações futuras):
- Reset/troca de senha e verificação de email.
- MFA/2FA, passkeys, login social/OAuth.
- Rate limiting, anti-bruteforce, captcha.
- Papéis/permissões (RBAC).
- Deploy de produção com HTTPS gerenciado — o foco é rodar localmente.
