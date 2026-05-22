---
type: task
id: TASK-004
slug: todo-list
spec: ../02-SPEC.md
parallelism: parallel
depends_on: [TASK-001]
status: ready
estimated_complexity: small
files_touched:
  - src/routes/(protected)/+layout.svelte
  - src/lib/components/ui/sidebar/sidebar.svelte
  - src/lib/components/ui/sidebar/index.ts
shared_resources: []
---

# TASK-004 — Sidebar de navegação no layout protegido

## Objetivo
Adicionar um sidebar de navegação persistente à área protegida, com a aba "Todo List" visível e estrutura preparada para receber outros módulos. Serve ao objetivo 1 do PRD.

## Pré-condição
TASK-001 concluída (foundation). O `(protected)/+layout.server.ts` já existe e provê `data.user` — esta task só adiciona o `+layout.svelte`.

## Escopo (o que fazer)
1. Criar um primitivo `ui/sidebar` (`sidebar.svelte` + `index.ts`) no estilo dos componentes existentes (bits-ui + `tv`/`cn`, `data-slot`), com slots para marca, seções e itens de navegação.
2. Criar `src/routes/(protected)/+layout.svelte`: shell com sidebar à esquerda + área de conteúdo (`{@render children()}`). Mostrar o usuário logado (`data.user`) no rodapé do sidebar e um item de navegação "Todo List" apontando para `/todos` (marcando ativo conforme a rota atual).
3. Garantir que o dashboard existente continua renderizando dentro do novo shell.

## Restrições
- NÃO criar a página de todos nem suas actions — isso é TASK-005.
- NÃO criar os componentes específicos da todo (TodoItem etc.) — isso é TASK-003.
- NÃO alterar `+layout.server.ts` (a guarda de sessão já está pronta).
- NÃO importar `src/lib/server/*` no layout.

## Critérios de aceite
- [ ] Ao acessar qualquer rota protegida, o sidebar aparece à esquerda.
- [ ] O item "Todo List" navega para `/todos` e marca estado ativo na rota correspondente.
- [ ] O nome/email do usuário logado aparece no sidebar.
- [ ] O dashboard atual continua acessível e renderiza dentro do shell.

## DoD
- [ ] Critérios de aceite marcados
- [ ] Layout validado pelo svelte-autofixer (sem erros de runes)
- [ ] Sem TODO temporário
- [ ] Segurança: nenhum import server-only no layout
- [ ] files_touched bate com o diff
- [ ] Doc: deferida para /archive no fim da feature
