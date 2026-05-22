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
🔨 5 tasks geradas (2026-05-22), prontas para implementação

## Sumário dos arquivos
- [00-idea.md](./00-idea.md) — ideia original
- [01-PRD.md](./01-PRD.md) — requisitos de produto (approved)
- [02-SPEC.md](./02-SPEC.md) — especificação técnica (validated)
- [03-PLAN-EXEC.md](./03-PLAN-EXEC.md) — plano de execução em lotes
- tasks/
  - TASK-001 — Foundation: conexão compartilhada + migration (sequential)
  - TASK-002 — Camada de dados: repo + schemas (parallel, dep 001)
  - TASK-003 — Componentes de UI da Todo (parallel, dep 002)
  - TASK-004 — Sidebar no layout protegido (parallel, dep 001)
  - TASK-005 — Página /todos: load + actions (sequential, dep 002/003/004)

## Plano de execução previsto
- Lote 1: TASK-001 · Lote 2: TASK-002 ∥ TASK-004 · Lote 3: TASK-003 · Lote 4: TASK-005
- Caminho crítico: 001 → 002 → 003 → 005

## Decisões-chave
- [ADR-003](../../adr/ADR-003-custom-table-migration.md) — migration de tabela custom (SQL idempotente, fora do better-auth)
- [ADR-004](../../adr/ADR-004-shared-db-connection.md) — conexão SQLite compartilhada + camada repo
- [ADR-005](../../adr/ADR-005-todo-cascade-delete.md) — `ON DELETE CASCADE` nas tarefas (LGPD)
- Sem feature flag (feature aditiva); rollback é revert de código, schema permanece.

## Branch
feat/todo-list
