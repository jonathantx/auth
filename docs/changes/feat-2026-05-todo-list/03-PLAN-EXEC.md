---
title: "PLAN-EXEC — Telas protegidas + Todo List por usuário"
type: plan
slug: todo-list
spec: ../02-SPEC.md
generated_at: 2026-05-22
total_lotes: 4
---

# PLAN-EXEC — Telas protegidas + Todo List por usuário

## Resumo executivo

- **Total de tasks:** 5
- **Total de lotes:** 4
- **Paralelismo:** até 2 tasks simultâneas (Lote 2)
- **Tempo estimado:** ~9–11h humano equivalente (reconhecendo paralelismo no Lote 2)
- **Caminho crítico:** TASK-001 → TASK-002 → TASK-003 → TASK-005

---

## Lotes de execução

### Lote 1 — Foundation
**Tasks:** TASK-001 (sequential)
**Paralelismo:** 1 task
**Depende de:** nada
**Tempo estimado:** ~3h
**Observação:** Conexão SQLite compartilhada + migration da tabela `todo`. Toca migration, `auth.ts` e `package.json` (recursos compartilhados). Tudo depende dela.

### Lote 2 — Camada de dados + Sidebar
**Tasks:** TASK-002, TASK-004 (parallel)
**Paralelismo:** 2 tasks simultâneas
**Depende de:** Lote 1
**Tempo estimado:** ~3h (rodando em paralelo)
**Observação:** TASK-002 (repo + schemas, server-only) e TASK-004 (layout + sidebar, client) não colidem em arquivos.

### Lote 3 — Componentes da Todo
**Tasks:** TASK-003 (parallel)
**Paralelismo:** 1 task
**Depende de:** TASK-002 (precisa dos tipos/enums dos schemas)
**Tempo estimado:** ~3h
**Observação:** Componentes visuais (TodoItem, TodoForm, filtros, badges) sobre bits-ui.

### Lote 4 — Página /todos
**Tasks:** TASK-005 (sequential)
**Paralelismo:** 1 task
**Depende de:** TASK-002, TASK-003, TASK-004
**Tempo estimado:** ~2h
**Observação:** Montagem end-to-end: load + form actions + composição da tela. Fecha os critérios de aceite.

---

## Grafo de dependências

```mermaid
graph TD
  T1["TASK-001<br/>Foundation (DB)"]
  T2["TASK-002<br/>Camada de dados"]
  T3["TASK-003<br/>Componentes UI"]
  T4["TASK-004<br/>Sidebar/Layout"]
  T5["TASK-005<br/>Página /todos"]
  T1 --> T2
  T1 --> T4
  T2 --> T3
  T2 --> T5
  T3 --> T5
  T4 --> T5
```

---

## Observações

- Nenhuma task ficou `large` — decomposição equilibrada (4 medium, 1 small).
- Tasks sequenciais: TASK-001 (migration + `package.json` + refator de `auth.ts` = recursos compartilhados) e TASK-005 (agrega tudo). Ordem respeitada.
- TASK-001 refatora `src/lib/server/auth.ts` (código de auth já entregue) — validar login/signup após a mudança.
- Lote 2 é o único com paralelismo real (TASK-002 ∥ TASK-004).

---

## Execução

Escolha o modo:
- `/run-all todo-list` — autônomo, sequencial, 1 commit por task, sem pausa.
- `/preparar-lote todo-list` — manual, lote por lote, com paralelismo real e revisão entre lotes.
- `/implement TASK-NNN` — rodar uma task específica manualmente.
