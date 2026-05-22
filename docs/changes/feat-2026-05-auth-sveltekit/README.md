---
type: change
kind: feature
slug: auth-sveltekit
status: draft
external_id: null
created: 2026-05-21
delivered_at: null
---

# Sistema de autenticação com SvelteKit

> Cadastro, login, logout, proteção de rota e dashboard autenticada, com sessão persistente e dados em SQLite via Docker.

## Estado atual
✅ 5/5 tasks implementadas (2026-05-21) em `feat/auth-sveltekit`. Golden path validado (signup→login→dashboard→logout, guard, open-redirect) e persistência Docker confirmada. Pronta para `/archive`.

## Sumário dos arquivos
- [00-idea.md](./00-idea.md) — ideia original
- [01-PRD.md](./01-PRD.md) — requisitos de produto (approved)
- [02-SPEC.md](./02-SPEC.md) — especificação técnica (validated)
- [03-PLAN-EXEC.md](./03-PLAN-EXEC.md) — plano de execução em lotes (DAG)
- [ADR-001](../../adr/ADR-001-auth-stack-better-auth-sqlite.md) — Better Auth + better-sqlite3
- [ADR-002](../../adr/ADR-002-sqlite-docker-volume.md) — topologia Docker do SQLite
- `tasks/` — 5 tasks de implementação:
  - TASK-001 (sequential) — scaffold SvelteKit + Tailwind + shadcn
  - TASK-002 (sequential, ←001) — Better Auth + SQLite + migração
  - TASK-003 (sequential, ←002) — hooks de sessão + guard
  - TASK-004 (sequential, ←003) — telas login/signup/dashboard
  - TASK-005 (parallel, ←002) — Docker + volume (paralela à 003)

## Plano de execução previsto
4 lotes; caminho crítico 001→002→003→004; Lote 3 roda TASK-003 e TASK-005 em paralelo. Ver `03-PLAN-EXEC.md`.

## Decisões-chave
- SvelteKit (Svelte 5) + adapter-node, npm, Node 22 LTS (no Docker).
- Better Auth (email/senha) com `better-sqlite3` direto, schema via CLI.
- Guard server-side em `(protected)/+layout.server.ts`; sessão lida no `hooks.server.ts`.
- SQLite em named volume Docker via `docker-compose.app.yml` separado.

## Branch
feat/auth-sveltekit
