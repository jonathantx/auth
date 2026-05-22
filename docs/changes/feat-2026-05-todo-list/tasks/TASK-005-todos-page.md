---
type: task
id: TASK-005
slug: todo-list
spec: ../02-SPEC.md
parallelism: sequential
depends_on: [TASK-002, TASK-003, TASK-004]
status: ready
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
- [ ] Criar tarefa (título + prioridade) reflete na lista sem reload.
- [ ] Alterar status persiste após recarregar.
- [ ] Editar título/prioridade persiste.
- [ ] Excluir remove a tarefa permanentemente.
- [ ] Filtros (Todas/Pendente/Em progresso/Realizado) mostram só o subconjunto correto.
- [ ] Usuário A não vê/edita/exclui tarefas de B (teste com duas contas).
- [ ] Estado vazio orientativo em lista vazia e em filtro sem resultado.
- [ ] Status/prioridade/título inválidos retornam `fail(400)` sem quebrar a página.

## DoD
- [ ] Critérios de aceite marcados
- [ ] Testes passando em banco isolado (CRUD + isolamento entre usuários)
- [ ] Verificado no browser (golden path + filtro + estado vazio)
- [ ] Sem TODO temporário
- [ ] Segurança: userId sempre de locals; isolamento validado
- [ ] files_touched bate com o diff
- [ ] Doc: deferida para /archive no fim da feature
