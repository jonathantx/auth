---
type: task
id: TASK-003
slug: todo-list
spec: ../02-SPEC.md
parallelism: parallel
depends_on: [TASK-002]
status: ready
estimated_complexity: medium
files_touched:
  - src/lib/components/todos/TodoItem.svelte
  - src/lib/components/todos/TodoForm.svelte
  - src/lib/components/todos/StatusFilter.svelte
  - src/lib/components/todos/StatusBadge.svelte
  - src/lib/components/todos/PriorityBadge.svelte
  - src/lib/components/ui/badge/badge.svelte
  - src/lib/components/ui/badge/index.ts
shared_resources: []
---

# TASK-003 — Componentes de UI da Todo List

## Objetivo
Criar os componentes visuais reutilizáveis da feature (item de tarefa, formulário, filtro de status, badges de status/prioridade), no estilo dos componentes existentes em `src/lib/components/ui/` (bits-ui + tailwind-variants). Serve aos objetivos 2–5 do PRD e às boas práticas de UI (badges, estados claros).

## Pré-condição
TASK-002 concluída — tipos/enums (`TodoStatus`, `TodoPriority`, `Todo`) disponíveis em `src/lib/schemas/todo.ts` para tipar as props.

## Escopo (o que fazer)
1. Criar um primitivo `ui/badge` (`badge.svelte` + `index.ts`) com `tailwind-variants` (variantes para cores de status/prioridade), seguindo o padrão de `ui/button` (`tv`, `cn`, `data-slot`).
2. `StatusBadge.svelte` e `PriorityBadge.svelte` — mapeiam o valor do enum para o label PT-BR e a variante de cor do badge.
3. `TodoForm.svelte` — formulário de criação (título + select de prioridade). Recebe handlers/usa `use:enhance` no consumidor; expõe flag de loading e desabilita o botão durante o submit (anti double-submit).
4. `TodoItem.svelte` — card de uma tarefa: título, badges, ação de mudar status, editar e excluir. Props tipadas com `Todo`. Runes Svelte 5 (`$props`, `$bindable` onde fizer sentido).
5. `StatusFilter.svelte` — tabs (Todas / Pendente / Em progresso / Realizado), refletindo/alterando o filtro (via querystring, navegação client-side).

## Restrições
- NÃO acessar o banco nem importar `src/lib/server/*` (componentes são client/SSR-safe).
- NÃO criar a página nem as form actions — isso é TASK-005.
- NÃO criar o sidebar/layout — isso é TASK-004.
- Componentes recebem dados via props; nenhuma lógica de persistência aqui.

## Critérios de aceite
- [ ] Badges renderizam label PT-BR e cor por status/prioridade.
- [ ] `TodoForm` desabilita o submit durante envio.
- [ ] `TodoItem` exibe título, status, prioridade e expõe ações (status/editar/excluir) via callbacks/forms.
- [ ] `StatusFilter` reflete o filtro ativo e permite trocar entre as 4 opções.
- [ ] Estilo coerente com `ui/button` (tokens primary/muted/destructive, `cn`, `tv`).

## DoD
- [ ] Critérios de aceite marcados
- [ ] Componentes validados pelo svelte-autofixer (sem erros de runes)
- [ ] Sem TODO temporário
- [ ] Segurança: nenhum import de server-only em componentes
- [ ] files_touched bate com o diff
- [ ] Doc: deferida para /archive no fim da feature
