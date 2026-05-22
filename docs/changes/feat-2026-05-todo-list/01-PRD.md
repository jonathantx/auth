---
title: "PRD — Telas protegidas + Todo List por usuário"
type: prd
kind: feature
slug: todo-list
status: approved
external_id: null
idea: ./00-idea.md
created: 2026-05-22
approved_by: "Jonathan Teixeira"
approved_at: 2026-05-22
---

# PRD — Telas protegidas + Todo List por usuário

> Dá estrutura de navegação à área logada (sidebar) e entrega a primeira funcionalidade de produto: cada usuário gerencia sua própria lista de tarefas, com status e prioridade.

## Problema
A área autenticada hoje tem apenas um dashboard mínimo (um card com nome e email do usuário) e nenhuma navegação estruturada. Não há nenhuma funcionalidade de produto — o usuário loga e não tem o que fazer. Falta: (1) um esqueleto de navegação onde os módulos do sistema vão viver, e (2) a primeira funcionalidade real, uma lista de tarefas. Não existe gestão de tarefas em lugar nenhum hoje (nem planilha, nem app externo).

## Usuários afetados
Os próprios usuários autenticados do sistema (login por email+senha). Não há perfis/roles distintos hoje, então o impacto é uniforme — todo usuário logado passa a ter acesso ao sidebar e à aba Todo List. Volume de usuários e de tarefas por usuário: [a confirmar — não há números na base atual].

## Objetivos
1. Área protegida ganha um sidebar de navegação persistente, com a aba "Todo List" visível (estrutura preparada para receber outros módulos depois).
2. Usuário consegue criar várias tarefas, cada uma com título e prioridade (alta / média / baixa).
3. Cada tarefa tem um dos três status: pendente, em progresso, realizado — e o usuário consegue alterar o status.
4. Usuário consegue editar e excluir suas tarefas.
5. Usuário consegue filtrar a lista por status (Todas / Pendente / Em progresso / Realizado).
6. Isolamento por usuário: cada usuário vê e manipula somente as suas próprias tarefas.

## Não-objetivos
- Subtarefas (subtasks).
- Múltiplos responsáveis / atribuição de tarefa a outros usuários (assignees).
- Datas de vencimento, lembretes e notificações.
- Drag-and-drop entre status (pode entrar numa iteração futura; v1 muda status por ação direta).
- Busca textual avançada, ordenação customizada e visão em grade/board (kanban).
- Compartilhamento de listas entre usuários ou times.
- Política de retenção/arquivamento automático de tarefas antigas.

## Critérios de aceite
- Ao logar, o usuário vê um sidebar com as seções do sistema e a aba "Todo List" acessível.
- Na aba Todo List, o usuário cria uma tarefa informando título e prioridade, e ela aparece imediatamente na lista.
- O usuário altera o status de uma tarefa entre pendente, em progresso e realizado, e a mudança persiste após recarregar a página.
- O usuário edita o título/prioridade de uma tarefa existente e a mudança persiste.
- O usuário exclui uma tarefa e ela desaparece da lista permanentemente.
- Os filtros por status (Todas / Pendente / Em progresso / Realizado) mostram apenas as tarefas correspondentes.
- Um usuário A nunca vê, edita ou exclui tarefas de um usuário B — verificável criando tarefas em duas contas distintas.
- Estado vazio: na primeira visita (sem tarefas) e em filtros sem resultado, a tela mostra uma mensagem orientativa em vez de uma área em branco.

## Métricas de sucesso
- Funcionalidade entregue e utilizável end-to-end pelos critérios de aceite acima.
- Zero vazamento de tarefas entre contas (isolamento por usuário garantido).
- [a confirmar] Adoção: % de usuários ativos que criam ao menos uma tarefa — sem baseline hoje, definir meta após release.

## Restrições legais e operacionais
- **Isolamento por usuário é requisito de segurança crítico (LGPD):** toda leitura/escrita de tarefa deve ser filtrada pelo usuário da sessão. Falha aqui implica vazamento de dados pessoais entre contas.
- **Conteúdo livre = dado pessoal:** título/descrição das tarefas são texto livre do próprio usuário e podem conter dados pessoais — o tratamento deve deixar claro que o conteúdo pertence ao usuário.
- **Exclusão de conta / cascata:** definir o que acontece com as tarefas quando uma conta é excluída (deleção em cascata vs. registros órfãos). Sem cascata explícita, ficam órfãos que conflitam com o direito de eliminação da LGPD. Hoje não há fluxo visível de exclusão de conta. [a confirmar com produto].
- **Retenção:** não há política de retenção/arquivamento de tarefas — fica como não-objetivo da v1, mas precisa ser decidido eventualmente. [a confirmar].
- **Backup/durabilidade:** o DB é um arquivo SQLite único em volume Docker (`auth_data:/data`); perda do volume = perda de tarefas e auth juntos. Não há rotina de backup identificada. [a confirmar — item operacional].

## Achados da pesquisa

**Codebase (precedentes e contexto):**
- Rotas protegidas em `src/routes/(protected)/` com guarda em `+layout.server.ts` que valida `event.locals.session` e redireciona para `/login?redirectTo=…` se não autenticado; hoje só existe `/dashboard`.
- Sessão/usuário populados em `src/hooks.server.ts` via better-auth (`auth.api.getSession`), acessíveis em `event.locals.user`/`event.locals.session`; tipos em `src/app.d.ts`.
- Persistência: better-auth + better-sqlite3, instância singleton em `src/lib/server/auth.ts` (WAL, busy_timeout 5s); SQL direto, sem ORM.
- Migrations: `scripts/migrate.ts` aplica o schema gerenciado pelo better-auth; não há migrations customizadas hoje — a tabela de tarefas exigirá schema próprio.
- Componentes UI em `src/lib/components/ui/` (button, card, input, label, alert) — wrappers Svelte 5 sobre **bits-ui** + tailwind-variants. O projeto **não** usa shadcn-svelte (o mockup é shadcn).
- Padrão de mutação de dados: form actions em `+page.server.ts` que leem `request.formData()`, validam com zod (`src/lib/schemas/auth.ts`), e retornam `fail()`/`redirect()` — exemplo em `src/routes/(auth)/signup/+page.server.ts`. Front usa `use:enhance` + runes (`$state`).
- Utilitário `safeRedirectTo()` em `src/lib/server/redirect.ts` para evitar open-redirect.

**Boas práticas / expectativas de usuário:**
- Optimistic UI nas mutações (criar, alternar status/prioridade, excluir) é table-stakes em apps de tarefa — mostrar o resultado na hora e reverter em caso de erro do servidor.
- Estados vazios de primeira classe (lista vazia e filtro sem resultado): título + instrução curta + CTA para criar a primeira tarefa. Pareie com estados de loading e erro explícitos.
- Manter o número de status/prioridades enxuto (Hick's Law): 3 status + 3 prioridades já é um teto saudável — não expandir.
- Default de filtro sensato (ex.: não deixar "realizado" poluir a visão padrão) e ordenação estável para não "perder" itens visualmente ao filtrar.

**Soluções externas candidatas (para o /spec avaliar):**
- **shadcn-svelte** (UI/sidebar) — componentes copy-paste sobre bits-ui + Tailwind (a stack exata do repo); é a referência do mockup. MIT, mantido (suporte a Svelte 5 + Tailwind v4). Adequação: copiar o primitivo Sidebar e as linhas de tarefa direto, sem adicionar dependência de runtime.
- **svelte-dnd-action** (drag-and-drop, MIT, maduro) — só se a v1 incluir arrastar entre status; verificar compatibilidade com runes (Svelte 5). Marcado como não-objetivo na v1.
- **SvelteKit nativo (form actions + `use:enhance`)** — sem nova dependência; melhor encaixe dado o app server-first já existente. Aceleradores opcionais: **Superforms** (zod já é dep) e **optimistikit** para optimistic UI.

## Decisões em aberto (para o /spec resolver)
- Schema da tabela de tarefas (campos, índices por usuário+status, FK para o usuário) e como aplicar a migration ao lado do schema do better-auth.
- `ON DELETE CASCADE` vs. limpeza explícita das tarefas na exclusão de conta.
- Rota/estrutura: aba dedicada `src/routes/(protected)/todos/` vs. seção dentro do dashboard; onde mora o `+layout.svelte` do sidebar.
- Copiar componentes shadcn-svelte (sidebar, tabs, checkbox, badge) sobre a base bits-ui existente vs. construir do zero a partir de bits-ui.
- Optimistic UI via `use:enhance` puro vs. Superforms/optimistikit.
- Filtro por status: client-side (sobre dados já carregados) vs. via querystring no servidor.
