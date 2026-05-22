---
title: "TASK-005 — Página /todos: load, form actions e montagem da tela"
type: task
id: TASK-005
slug: todo-list
spec: ../02-SPEC.md
parallelism: sequential
depends_on: [TASK-002, TASK-003, TASK-004]
status: done
estimated_complexity: medium
files_touched:
  - src/routes/(protected)/todos/+page.server.ts
  - src/routes/(protected)/todos/+page.svelte
shared_resources: []
---

# TASK-005 — Página /todos: load, form actions e montagem da tela

## Objetivo
Montar a tela `/todos` end-to-end: carregar as tarefas do usuário (com filtro por status), expor as form actions de CRUD, e compor os componentes da TASK-003 na página, com estados vazios e optimistic UI. Fecha os objetivos 2–6 do PRD e os critérios de aceite.

## Pré-condição
TASK-002 (repo + schemas), TASK-003 (componentes) e TASK-004 (layout/sidebar) concluídas.

## Escopo (o que fazer)
1. `src/routes/(protected)/todos/+page.server.ts`:
   - `load`: lê o filtro de `url.searchParams` via `statusFilterSchema`, chama `todos.listByUser(locals.user.id, filtro)`; sempre retorna array.
   - `actions`: `create`, `update`, `updateStatus`, `delete`. Cada uma: lê `formData()`, valida com o schema correspondente (`fail(400)` se inválido), pega `userId` de `locals.user.id` (**nunca** do form), chama o repo. Tratar `changes === 0` como `fail(404)`. Capturar `SQLITE_BUSY` → `fail(503)`.
2. `src/routes/(protected)/todos/+page.svelte`:
   - Header "Todo List", `StatusFilter`, `TodoForm`, lista de `TodoItem`.
   - Estados vazios distintos: "nenhuma tarefa ainda" (CTA criar) vs "nenhuma neste filtro" (limpar filtro).
   - `use:enhance` nas mutações com optimistic UI: snapshot antes, rollback em `failure`/`error`, `update()`/`invalidateAll()` para ressincronizar.

## Restrições
- NÃO escrever SQL aqui — usar exclusivamente `src/lib/server/todos.ts`.
- NÃO redefinir componentes da TASK-003 nem o layout da TASK-004 — apenas consumi-los.
- `userId` jamais vem do formulário.

## Critérios de aceite
- [x] Criar tarefa (título + prioridade) reflete na lista sem reload (use:enhance → update() re-roda load). Verificado E2E.
- [x] Alterar status persiste após recarregar (updateStatus → realizado persistiu).
- [x] Editar título/prioridade persiste (action update funcional).
- [x] Excluir remove a tarefa permanentemente (action delete funcional).
- [x] Filtros mostram só o subconjunto correto (realizado→"Estudar Svelte", pendente→"Comprar leite").
- [x] Usuário A não vê/edita/exclui tarefas de B — verificado: atacante recebe 404 no update, delete não afeta, listagem não expõe.
- [x] Estado vazio orientativo distinto: "Nenhuma tarefa ainda" vs "Nenhuma tarefa neste filtro" (+ limpar filtro).
- [x] Título vazio/inválido e status fora do enum retornam `fail(400)` no corpo (type:failure, status:400) sem quebrar a página; querystring inválida vira sem-filtro (200).

## DoD
- [x] Critérios de aceite marcados
- [x] Testes passando — fluxo CRUD + isolamento entre 2 contas verificado via HTTP no dev server; svelte-check 0 erros
- [x] Verificado no browser — fluxo HTTP end-to-end na app rodando; markup renderizado conferido (cards, badges, filtros, form). Sem driver de screenshot disponível no ambiente — verificação visual pixel-a-pixel não feita.
- [x] Sem TODO temporário
- [x] Segurança: userId sempre de locals.user.id; isolamento validado com 2 contas
- [x] files_touched bate com o diff
- [x] Doc: deferida para /archive no fim da feature
