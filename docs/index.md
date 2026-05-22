---
title: SDD — Spec-Driven Development
description: Local-first workflow where each change starts from a versioned specification and ends with updated documentation.
---

# SDD — Spec-Driven Development

This project uses a local-first SDD workflow.

Every relevant change should move through:

```text
idea -> PRD -> SPEC -> tasks -> implementation -> archive
```

## Start Here

- [Constitution](./explanation/constitution.md) — project rules for humans and AI agents.
- [Changelog](./CHANGELOG.md) — delivered changes.
- [Change entregue: auth-sveltekit](./changes/feat-2026-05-auth-sveltekit/README.md) — archive da feature com PRD, SPEC, plano e tasks.
- ADRs: [Better Auth + SQLite](./adr/ADR-001-auth-stack-better-auth-sqlite.md) · [SQLite em Docker](./adr/ADR-002-sqlite-docker-volume.md)

## App

- [Arquitetura](./explanation/architecture.md) — como a autenticação está estruturada.
- Guides: [Rodar localmente](./guides/run-locally.md) · [Rodar via Docker](./guides/run-with-docker.md)
- Reference: [Rotas](./reference/routes.md) · [Configuração](./reference/configuration.md)
