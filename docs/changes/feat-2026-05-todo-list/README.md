---
type: change
kind: feature
slug: todo-list
status: draft
external_id: null
created: 2026-05-22
delivered_at: null
---

# Telas protegidas + Todo List por usuário

> Sidebar de navegação na área logada e uma aba "Todo List" com CRUD de tarefas por usuário (status + prioridade).

## Estado atual
📐 SPEC gerada (2026-05-22), pronta para decomposição em tasks (aguardando validação)

## Sumário dos arquivos
- [00-idea.md](./00-idea.md) — ideia original
- [01-PRD.md](./01-PRD.md) — requisitos de produto (approved)
- [02-SPEC.md](./02-SPEC.md) — especificação técnica (draft)

## Decisões-chave
- [ADR-003](../../adr/ADR-003-custom-table-migration.md) — migration de tabela custom (SQL idempotente, fora do better-auth)
- [ADR-004](../../adr/ADR-004-shared-db-connection.md) — conexão SQLite compartilhada + camada repo
- [ADR-005](../../adr/ADR-005-todo-cascade-delete.md) — `ON DELETE CASCADE` nas tarefas (LGPD)
- Sem feature flag (feature aditiva); rollback é revert de código, schema permanece.

## Branch
feat/todo-list
