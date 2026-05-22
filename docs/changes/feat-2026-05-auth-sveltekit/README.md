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
📐 SPEC gerada (2026-05-21), pronta para decomposição em tasks (após validar)

## Sumário dos arquivos
- [00-idea.md](./00-idea.md) — ideia original
- [01-PRD.md](./01-PRD.md) — requisitos de produto (approved)
- [02-SPEC.md](./02-SPEC.md) — especificação técnica (draft)
- [ADR-001](../../adr/ADR-001-auth-stack-better-auth-sqlite.md) — Better Auth + better-sqlite3
- [ADR-002](../../adr/ADR-002-sqlite-docker-volume.md) — topologia Docker do SQLite

## Decisões-chave
- SvelteKit (Svelte 5) + adapter-node, pnpm, Node 22 LTS.
- Better Auth (email/senha) com `better-sqlite3` direto, schema via CLI.
- Guard server-side em `(protected)/+layout.server.ts`; sessão lida no `hooks.server.ts`.
- SQLite em named volume Docker via `docker-compose.app.yml` separado.

## Branch
feat/auth-sveltekit
