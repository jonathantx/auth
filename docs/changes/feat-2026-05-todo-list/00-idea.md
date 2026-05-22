---
title: "Telas protegidas + Todo List por usuário"
type: change
kind: feature
slug: todo-list
status: draft
external_id: null
created: 2026-05-22
---

# Telas protegidas + Todo List por usuário

> Sidebar de navegação na área logada e uma aba "Todo List" com CRUD de tarefas por usuário, com status e prioridade.

## Problema
A área logada hoje tem apenas um dashboard mínimo (card com nome/email do usuário) e nenhuma navegação estruturada nem funcionalidade de produto. Falta um esqueleto de navegação (sidebar) onde os módulos do sistema vão viver e a primeira funcionalidade real para o usuário: uma lista de tarefas.

## Quem afeta
Os próprios usuários autenticados do sistema. Funcionalidade totalmente nova — não há lista de tarefas hoje, em nenhum lugar (planilha, app externo ou papel).

## Workaround atual
Nenhum. Não existe gestão de tarefas no produto hoje.

## Sucesso parece com
Usuário loga, vê um sidebar à esquerda com as seções do sistema, entra na aba "Todo List" e consegue:
- Criar várias tarefas (título + prioridade).
- Ver suas tarefas em cards, com status (pendente / em progresso / realizado) e prioridade (alta / média / baixa).
- Filtrar por status via tabs (Todas / Pendente / Em progresso / Realizado).
- Mover/editar o status de uma tarefa.
- Editar e excluir tarefas.
- Cada usuário vê apenas as suas próprias tarefas (isolamento por usuário no backend).

Visual de referência (mockup do usuário): layout estilo shadcn-svelte — sidebar com seções, header "Todo List", tabs de filtro, busca de tarefas, cards com checkbox/título/badges de status e prioridade, botão "+" para adicionar.

## Escopo da v1
**Dentro:** sidebar de navegação, aba Todo List, CRUD de tarefas, 3 status, 3 níveis de prioridade, filtro por status, isolamento por usuário (front + back).

**Fora (por enquanto):** subtasks, múltiplos responsáveis/assignees, datas de vencimento, notificações, busca avançada — aparecem no mockup mas não entram na v1.

## Urgência
Média — funcionalidade nova e prioritária para dar utilidade à área logada, mas sem prazo crítico.

## Notas
- **Stack atual (do codebase):** SvelteKit com layout groups `(auth)` e `(protected)`. Guarda de sessão em `src/routes/(protected)/+layout.server.ts` (redireciona para `/login` sem `locals.session`). Usuário acessível via `event.locals.user` / `event.locals.session` (better-auth em `src/hooks.server.ts`).
- **Persistência:** better-auth + better-sqlite3 (SQLite em `.dev-auth.sqlite`, WAL). SQL direto, sem ORM. Schema/migrations via `npm run migrate` (`scripts/migrate.ts`). A tabela de tarefas precisará de schema/migration próprios (FK para o usuário).
- **UI:** o projeto NÃO usa shadcn-svelte. Usa **bits-ui** (headless) + Tailwind, com componentes wrapper em `src/lib/components/ui/` (button, card, input, label, alert). O mockup é shadcn, mas a implementação deve reaproveitar/estender os componentes bits-ui existentes — visualmente equivalente. A SPEC vai decidir se cria componentes novos (sidebar, badge, tabs, checkbox) sobre bits-ui.
- Nova rota sugerida: `src/routes/(protected)/todos/` (ou aba dentro do dashboard) — definição final no PRD/SPEC.
