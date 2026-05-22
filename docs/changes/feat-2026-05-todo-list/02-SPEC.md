---
title: "SPEC — Telas protegidas + Todo List por usuário"
type: spec
kind: feature
slug: todo-list
status: validated
external_id: null
prd: ./01-PRD.md
adrs: [ADR-003, ADR-004, ADR-005]
created: 2026-05-22
approved_by: "Jonathan Teixeira"
approved_at: 2026-05-22
---

# SPEC — Telas protegidas + Todo List por usuário

## Decisões de stack
- **Persistência:** SQL direto via `better-sqlite3` (sem ORM), mantendo o estilo do projeto. Tabela custom `todo` criada por SQL idempotente em script de migração próprio ([ADR-003]).
- **Conexão:** uma única conexão compartilhada entre o better-auth e a aplicação, extraída para `src/lib/server/db.ts` ([ADR-004]). Mesmos pragmas (`WAL`, `busy_timeout = 5000`) + `foreign_keys = ON` (necessário para o CASCADE).
- **Acesso a dados:** módulo repositório `src/lib/server/todos.ts` com prepared statements; toda função filtra por `userId`.
- **Mutações:** form actions SvelteKit + validação zod + `use:enhance` no front (mesmo padrão de `(auth)/signup`). Sem novas dependências — nada de Superforms/optimistikit nesta v1 (decisão tática reversível, não vira ADR).
- **UI:** componentes próprios sobre **bits-ui** + `tailwind-variants`, no mesmo estilo de `src/lib/components/ui/` (o projeto não usa shadcn-svelte; o mockup é só referência visual).

## Modelo de dados
Nova tabela `todo` (espelha o estilo do better-auth: `id` TEXT, timestamps):

```sql
CREATE TABLE IF NOT EXISTS todo (
  id        TEXT PRIMARY KEY,
  userId    TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  title     TEXT NOT NULL,
  status    TEXT NOT NULL DEFAULT 'pendente'
            CHECK (status IN ('pendente','em_progresso','realizado')),
  priority  TEXT NOT NULL DEFAULT 'media'
            CHECK (priority IN ('alta','media','baixa')),
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_todo_user_status ON todo(userId, status);
```

- FK `ON DELETE CASCADE` ([ADR-005]) + `PRAGMA foreign_keys = ON` na conexão.
- `CHECK` nas colunas enum = defesa em profundidade (além da validação zod no servidor).
- Índice composto `(userId, status)` cobre o filtro por status do usuário.
- Tabelas do better-auth (`user`, etc.) não mudam.

## Arquitetura

### Componentes novos
- `src/lib/server/db.ts` — singleton da conexão SQLite compartilhada (WAL, busy_timeout, foreign_keys ON). Refatora `auth.ts` para consumi-la.
- `src/lib/server/todos.ts` — repositório: `listByUser(userId, status?)`, `create({userId,title,priority})`, `update({id,userId,title,priority})`, `updateStatus({id,userId,status})`, `remove({id,userId})`. Todas com `WHERE ... AND userId = ?`; mutações checam `result.changes`.
- `src/lib/schemas/todo.ts` — schemas zod: `createTodoSchema`, `updateTodoSchema`, `updateStatusSchema`, e parser tolerante do filtro (`statusFilterSchema` com `.catch(undefined)`).
- `src/routes/(protected)/+layout.svelte` — layout com sidebar de navegação persistente (aba Todo List ativa; estrutura pronta para mais módulos). Consome `data.user` do `+layout.server.ts` já existente.
- `src/routes/(protected)/todos/+page.server.ts` — `load` (lê filtro da querystring, chama `listByUser`) + actions (`create`, `update`, `updateStatus`, `delete`).
- `src/routes/(protected)/todos/+page.svelte` — lista de tarefas, tabs de filtro, formulário de criação, estados vazios; runes + `use:enhance`.
- `src/lib/components/todos/` — `TodoItem.svelte`, `TodoForm.svelte`, `StatusFilter.svelte`, `StatusBadge.svelte`/`PriorityBadge.svelte` (sobre bits-ui + tv).
- `scripts/migrate-todos.ts` — aplica o SQL da tabela `todo` (idempotente), encadeado após `migrate.ts` no comando `npm run migrate`.

### Rotas / endpoints
- `GET /todos` (protegida) — lista, com filtro opcional `?status=pendente|em_progresso|realizado`.
- Form actions no mesmo `+page.server.ts`: `?/create`, `?/update`, `?/updateStatus`, `?/delete`.
- O dashboard atual (`(protected)/dashboard`) permanece; ganha o sidebar via novo `+layout.svelte`.

### Fluxo principal (criar tarefa)
1. `load` chama `todos.listByUser(locals.user.id, statusFiltro)` → renderiza lista ou estado vazio.
2. Usuário submete `TodoForm` (título + prioridade) com `use:enhance`.
3. Action `create`: valida com `createTodoSchema` (`fail(400)` se inválido), pega `userId` de `locals.user.id` (nunca do form), chama `todos.create(...)`.
4. SvelteKit reinvoca `load` → lista atualizada sem reload.

## Decisões técnicas
- **`userId` sempre de `locals.user.id`**, jamais do `formData` — base do isolamento por usuário.
- **Filtro por querystring no servidor** (`?status=`): query usa o índice, estado é linkável/recarregável, coerente com SSR. Valor inválido → tratado como "sem filtro" (não quebra a página).
- **Limite de título:** `trim()` + `min(1)` + `max(200)` no zod.
- **`busy_timeout = 5000`** já existente cobre contenção de escrita do SQLite; transações multi-statement (se houver) via `db.transaction()`.
- **Optimistic UI** via callback do `use:enhance`: snapshot do estado antes da mutação, rollback em `failure`/`error`, `update()` para ressincronizar.

## Edge cases tratados
- **IDOR (crítico):** mutações usam `WHERE id = ? AND userId = ?`; `changes === 0` → `fail(404)`. `userId` nunca vem do form.
- **Título inválido** (vazio, só espaços, longo, unicode): zod `trim().min(1).max(200)`; persiste versão trimada; `fail(400)` repovoando o input.
- **Status/prioridade fora do enum:** `z.enum(...)` no servidor + `CHECK` na coluna; `fail(400)`.
- **Editar tarefa já deletada (race entre abas):** statement condicional único (sem TOCTOU); `changes === 0` → `fail(404)`; front remove o item local e avisa.
- **`SQLITE_BUSY` sob concorrência:** `busy_timeout`; se estourar, capturar `err.code` → `fail(503)` (retryável), não 500.
- **Filtro inválido na querystring:** `z.enum(...).optional().catch(undefined)` → vira "sem filtro"; sempre param bound, nunca interpolado.
- **Estados vazios:** distinguir "nenhuma tarefa ainda" (CTA criar) de "nenhuma neste filtro" (limpar filtro); `load` sempre retorna array.
- **Submit duplo:** desabilitar botão durante o submit via flag `$state`; delete idempotente (segundo `changes===0` tratado como sucesso silencioso).
- **FK órfã:** `ON DELETE CASCADE` + `PRAGMA foreign_keys = ON` na conexão; migração roda no passo de migrate, não lazy.

## Estratégia de rollback
- **Como desfazer:** `git revert` do range da feature (ou redeploy da imagem anterior) — remove rotas `(protected)/todos`, o sidebar, componentes e o repo. O volume SQLite permanece intocado.
- **Impacto se rollback após X dias:** a tabela `todo` terá dados reais. Reverter o código deixa a tabela órfã, o que é **inerte** (tabela sem leitor não consome recurso relevante nem quebra nada). **Risco de perda de dados = zero**, desde que o rollback não toque no schema.
- **Feature flag necessária:** não. Feature puramente aditiva (rota + sidebar + tabela); o kill switch natural é o revert/redeploy num único container. Flag seria overhead sem ganho.
- **Migration reversível:** o `CREATE TABLE IF NOT EXISTS` é idempotente na ida; a volta (`DROP TABLE`) é destrutiva e irreversível. **Rollback NÃO deve mexer no schema** — deixar a tabela. Drop só via decisão manual deliberada, com backup do `.sqlite`.
- **Backwards compatibility:** sem breaking change. Schema só cresce; código antigo e novo convivem sobre o mesmo banco. Sem período de coexistência.

## Performance esperada
Sem impacto relevante. Listagem é uma query indexada por `(userId, status)` sobre tabela de escala pequena (tarefas por usuário). Mutações são single-statement. SQLite single-writer já é adequado ao volume esperado de uma área logada.

## Riscos
- **Vazamento entre usuários (alto impacto, baixa prob. se seguido o padrão):** mitigado por filtro `userId` centralizado no repo + teste com duas contas.
- **`foreign_keys` desligado anula o CASCADE (médio):** mitigado setando o pragma na conexão compartilhada e cobrindo em teste.
- **Refator de `auth.ts` para conexão compartilhada introduzir regressão no auth (médio):** mitigado mantendo pragmas idênticos e validando login/signup após a mudança.
- **Ordem de migração (auth antes de custom) (baixo):** mitigado encadeando no mesmo comando `migrate`.

## Arquivos a criar/modificar
**Criar:**
- `src/lib/server/db.ts`
- `src/lib/server/todos.ts`
- `src/lib/schemas/todo.ts`
- `src/routes/(protected)/+layout.svelte`
- `src/routes/(protected)/todos/+page.server.ts`
- `src/routes/(protected)/todos/+page.svelte`
- `src/lib/components/todos/TodoItem.svelte`
- `src/lib/components/todos/TodoForm.svelte`
- `src/lib/components/todos/StatusFilter.svelte`
- `src/lib/components/todos/StatusBadge.svelte`
- `src/lib/components/todos/PriorityBadge.svelte`
- `scripts/migrate-todos.ts`

**Modificar:**
- `src/lib/server/auth.ts` — consumir a conexão compartilhada de `db.ts`.
- `package.json` — encadear `migrate-todos` no script `migrate`.
- (eventual) `src/lib/components/ui/` — adicionar primitivos faltantes (ex.: badge/tabs/checkbox) se não couberem em `components/todos/`.

[ADR-003]: ../../adr/ADR-003-custom-table-migration.md
[ADR-004]: ../../adr/ADR-004-shared-db-connection.md
[ADR-005]: ../../adr/ADR-005-todo-cascade-delete.md
