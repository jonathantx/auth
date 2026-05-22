---
title: "TASK-002 — Camada de dados: repositório + schemas zod"
type: task
id: TASK-002
slug: todo-list
spec: ../02-SPEC.md
parallelism: parallel
depends_on: [TASK-001]
status: done
estimated_complexity: medium
files_touched:
  - src/lib/server/todos.ts
  - src/lib/schemas/todo.ts
shared_resources: []
---

# TASK-002 — Camada de dados: repositório + schemas zod

## Objetivo
Centralizar todo o acesso a dados das tarefas num módulo repositório com isolamento por usuário, e definir os schemas zod de validação (incluindo os enums de status/prioridade). Serve aos objetivos 2–6 do PRD e ao requisito crítico de isolamento. Materializa [ADR-004].

## Pré-condição
TASK-001 concluída — conexão `db.ts` disponível e tabela `todo` migrada.

## Escopo (o que fazer)
1. Criar `src/lib/schemas/todo.ts` com:
   - `createTodoSchema` — `title` (`.trim().min(1).max(200)`) + `priority` (`z.enum(['alta','media','baixa'])`).
   - `updateTodoSchema` — `id` (string) + `title` + `priority`.
   - `updateStatusSchema` — `id` (string) + `status` (`z.enum(['pendente','em_progresso','realizado'])`).
   - `statusFilterSchema` — `z.enum([...]).optional().catch(undefined)` para parsear o filtro da querystring de forma tolerante.
   - Tipos exportados (`TodoStatus`, `TodoPriority`, `Todo`) reaproveitáveis pela UI.
2. Criar `src/lib/server/todos.ts` (repositório, prepared statements sobre `db.ts`):
   - `listByUser(userId, status?)` — filtra por `userId` e opcionalmente `status`; usa o índice `(userId, status)`; sempre retorna array.
   - `create({ userId, title, priority })` — gera `id`, timestamps.
   - `update({ id, userId, title, priority })` — `WHERE id = ? AND userId = ?`; retorna `changes`.
   - `updateStatus({ id, userId, status })` — idem.
   - `remove({ id, userId })` — idem.
   - Toda função recebe e filtra por `userId`; mutações expõem `changes` para o caller tratar `0` como 404.

## Restrições
- NÃO escrever SQL inline em form actions — tudo passa por este repo.
- NÃO criar rotas, página ou componentes — isso é TASK-003/004/005.
- NÃO aceitar `userId` vindo de input externo na assinatura pública (o caller passa `locals.user.id`).

## Critérios de aceite
- [x] Todas as funções do repo filtram por `userId`.
- [x] Mutações usam `WHERE id = ? AND userId = ?` e retornam `changes`.
- [x] Schemas validam título (trim/min/max) e rejeitam status/prioridade fora do enum.
- [x] `statusFilterSchema` transforma valor inválido em `undefined` (sem filtro), não lança (`.catch(undefined)`).
- [x] `listByUser` sempre retorna array (nunca `undefined`).

## DoD
- [x] Critérios de aceite marcados
- [x] Testes passando — validação SQL com 2 contas: isolamento (changes=0), CHECK rejeita enum, delete idempotente; svelte-check 0 erros
- [x] Sem TODO temporário
- [x] Segurança: isolamento por userId em 100% das queries
- [x] ADR referenciada: [ADR-004]
- [x] files_touched bate com o diff
- [x] Doc: deferida para /archive no fim da feature

[ADR-004]: ../../../adr/ADR-004-shared-db-connection.md
