---
title: "Telas protegidas + Todo List por usuário"
type: change
kind: feature
slug: todo-list
status: delivered
external_id: null
created: 2026-05-22
delivered_at: 2026-05-22
---

# Telas protegidas + Todo List por usuário

> Sidebar de navegação na área logada e uma aba "Todo List" com CRUD de tarefas por usuário (status + prioridade).

## Estado
✅ Entregue em 2026-05-22 · branch feat/todo-list

## Sumário
Deu estrutura de navegação à área autenticada (sidebar persistente) e entregou a primeira funcionalidade de produto: cada usuário gerencia sua própria lista de tarefas. Criar, editar, excluir e mudar status (pendente / em progresso / realizado), com prioridade (alta / média / baixa) e filtro por status. Cada usuário vê e manipula somente as suas tarefas — isolamento garantido no servidor.

## Artefatos
- 📋 [PRD](./01-PRD.md) — aprovado em 2026-05-22
- 📐 [SPEC](./02-SPEC.md) — validada em 2026-05-22
- 🏛️ ADRs:
  - [ADR-003](../../adr/ADR-003-custom-table-migration.md) — migration de tabela custom (SQL idempotente, fora do Better Auth)
  - [ADR-004](../../adr/ADR-004-shared-db-connection.md) — conexão SQLite compartilhada + camada repo
  - [ADR-005](../../adr/ADR-005-todo-cascade-delete.md) — `ON DELETE CASCADE` nas tarefas (LGPD)

## Tasks executadas
| Task | Complexidade | Status |
|---|---|---|
| [TASK-001 — Foundation: conexão compartilhada + migration](./tasks/TASK-001-db-foundation.md) | medium | ✅ |
| [TASK-002 — Camada de dados: repo + schemas](./tasks/TASK-002-data-layer.md) | medium | ✅ |
| [TASK-003 — Componentes de UI da Todo](./tasks/TASK-003-todo-components.md) | medium | ✅ |
| [TASK-004 — Sidebar no layout protegido](./tasks/TASK-004-sidebar-layout.md) | small | ✅ |
| [TASK-005 — Página /todos: load + actions](./tasks/TASK-005-todos-page.md) | medium | ✅ |

## Mudanças de stack
Nenhuma dependência nova — usa o que já existia (better-sqlite3, bits-ui, tailwind-variants, zod, @lucide/svelte). O script `migrate` passou a encadear `scripts/migrate-todos.ts` após a migração do Better Auth.

## Configuração pós-deploy
Rodar `npm run migrate` (cria a tabela `todo`). No Docker, já roda automaticamente no start. Nenhuma env var nova, nenhuma flag.

## Como reverter (rollback)
Reverter o código (revert/redeploy da imagem anterior) — remove rota `/todos`, sidebar e componentes. O volume SQLite permanece intocado: a tabela `todo` fica órfã e inerte (sem leitor), sem perda de dados. **Não mexer no schema no rollback** — `DROP TABLE` é destrutivo. Sem feature flag (feature aditiva). Sem breaking change.

## Limitações conhecidas
- Sem subtarefas, assignees, datas de vencimento, lembretes/notificações.
- Sem drag-and-drop entre status (mudança de status por ação direta).
- Sem busca textual avançada, ordenação customizada ou visão kanban.
- Sem compartilhamento de listas entre usuários.
- Sem política de retenção/arquivamento de tarefas antigas.
- Optimistic UI via `use:enhance` padrão (re-sincroniza do servidor), não mutação otimista local.
- Verificação end-to-end feita via HTTP na app rodando; não houve verificação visual pixel-a-pixel (sem driver de screenshot no ambiente).
