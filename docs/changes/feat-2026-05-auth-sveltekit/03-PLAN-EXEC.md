---
title: "PLAN-EXEC — Sistema de autenticação com SvelteKit"
type: plan
slug: auth-sveltekit
spec: ../02-SPEC.md
generated_at: 2026-05-21
total_lotes: 4
---

# PLAN-EXEC — Sistema de autenticação com SvelteKit

## Resumo executivo

- **Total de tasks:** 5
- **Total de lotes:** 4
- **Paralelismo:** até 2 tasks simultâneas (Lote 3: TASK-003 + TASK-005)
- **Tempo estimado:** ~10-12h humano equivalente (~9h reconhecendo o paralelismo do Lote 3)
- **Caminho crítico:** TASK-001 → TASK-002 → TASK-003 → TASK-004

---

## Lotes de execução

### Lote 1 — Foundation
**Tasks:** TASK-001 (sequential)
**Paralelismo:** 1 task
**Depende de:** nada
**Tempo estimado:** ~3h
**Observação:** Scaffold SvelteKit + Tailwind + shadcn. Toca configs globais; todas dependem dela.

### Lote 2 — Auth core
**Tasks:** TASK-002 (sequential)
**Paralelismo:** 1 task
**Depende de:** Lote 1
**Tempo estimado:** ~3h
**Observação:** Instância Better Auth + SQLite + schemas Zod + migração. Materializa ADR-001.

### Lote 3 — Sessão/guard + Docker (paralelo)
**Tasks:** TASK-003, TASK-005 (parallel)
**Paralelismo:** 2 tasks simultâneas
**Depende de:** Lote 2
**Tempo estimado:** ~2h (maior das duas)
**Observação:** Sem colisão de arquivos — 003 toca hooks/locals/layout protegido; 005 toca Dockerfile.app/compose. TASK-004 precisa do guard (003), por isso o Docker corre em paralelo aqui.

### Lote 4 — Telas
**Tasks:** TASK-004 (sequential)
**Paralelismo:** 1 task
**Depende de:** TASK-003 (Lote 3)
**Tempo estimado:** ~3h
**Observação:** Landing, login, signup, dashboard + server actions. Fecha o golden path.

---

## Grafo de dependências

```mermaid
graph TD
  T1["TASK-001<br/>Scaffold SvelteKit + UI"]
  T2["TASK-002<br/>Better Auth + SQLite"]
  T3["TASK-003<br/>Hooks + guard"]
  T4["TASK-004<br/>Telas auth"]
  T5["TASK-005<br/>Docker + volume"]
  T1 --> T2
  T2 --> T3
  T2 --> T5
  T3 --> T4
```

---

## Observações

- Nenhuma task ficou `large` — decomposição equilibrada (4 medium, 1 small).
- TASK-005 (Docker) só depende de TASK-002, então roda em paralelo com TASK-003 sem tocar arquivos em comum.
- Recursos compartilhados (`package.json`, configs globais, schema do banco) concentram-se em TASK-001 e TASK-002, ambas `sequential` e no início do grafo — sem contenção com as paralelas do Lote 3.
- Validação manual do golden path (browser) está no DoD da TASK-004; persistência Docker no DoD da TASK-005.

---

## Execução

Escolha o modo:
- `/run-all auth-sveltekit` — autônomo, sequencial, 1 commit por task, sem pausa.
- `/preparar-lote auth-sveltekit` — manual, lote por lote, com paralelismo real (Lote 3) e revisão entre lotes.
- `/implement TASK-001` — rodar uma task específica manualmente.
