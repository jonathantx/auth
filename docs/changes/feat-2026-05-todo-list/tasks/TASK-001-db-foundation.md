---
title: "TASK-001 — Foundation: conexão compartilhada + migration da tabela todo"
type: task
id: TASK-001
slug: todo-list
spec: ../02-SPEC.md
parallelism: sequential
depends_on: []
status: done
estimated_complexity: medium
files_touched:
  - src/lib/server/db.ts
  - src/lib/server/auth.ts
  - scripts/migrate-todos.ts
  - package.json
shared_resources:
  - migration (schema da tabela todo)
  - conexão SQLite compartilhada
  - package.json (script migrate)
---

# TASK-001 — Foundation: conexão compartilhada + migration da tabela todo

## Objetivo
Estabelecer a base de persistência da feature: extrair a conexão SQLite para um singleton compartilhado entre better-auth e a aplicação, e criar a tabela `todo` via migração idempotente. Serve a todos os objetivos do PRD (é pré-requisito de toda a feature). Materializa [ADR-003] e [ADR-004].

## Pré-condição
Nenhuma.

## Escopo (o que fazer)
1. Criar `src/lib/server/db.ts`: singleton de `better-sqlite3` usando `env.DATABASE_PATH ?? './auth.sqlite'`, com os pragmas `journal_mode = WAL`, `busy_timeout = 5000` e **`foreign_keys = ON`** (necessário para o CASCADE — ver [ADR-005]). Seguir o padrão lazy do `auth.ts` (Proxy/lazy singleton) para não instanciar no build.
2. Refatorar `src/lib/server/auth.ts` para consumir a conexão de `db.ts` em vez de abrir `new Database(...)` próprio. Manter pragmas e comportamento idênticos — não alterar nada do contrato do better-auth.
3. Criar `scripts/migrate-todos.ts` (Node puro, reusando o padrão de `loadLocalEnv` de `scripts/migrate.ts`): aplica o SQL idempotente da tabela `todo` e do índice (ver "Modelo de dados" da SPEC), com `CREATE TABLE IF NOT EXISTS` + `CREATE INDEX IF NOT EXISTS`. Setar `PRAGMA foreign_keys = ON` na conexão do script também.
4. Encadear `migrate-todos` no script `migrate` do `package.json`, **após** a migração do better-auth.

## Restrições
- NÃO criar o repositório de queries (`todos.ts`) — isso é TASK-002.
- NÃO criar schemas zod — isso é TASK-002.
- NÃO tocar rotas, layouts ou componentes.
- NÃO alterar o comportamento observável do better-auth (login/signup devem continuar funcionando).

## Critérios de aceite
- [x] `db.ts` exporta uma conexão única com WAL, busy_timeout e foreign_keys ON.
- [x] `auth.ts` usa a conexão de `db.ts`; login e signup continuam funcionando (svelte-check 0 erros; sem mudança de contrato).
- [x] `npm run migrate` cria a tabela `todo` e o índice `idx_todo_user_status`, e é idempotente (rodado 2x sem falha).
- [x] FK `todo.userId → user.id ON DELETE CASCADE` presente; deletar um `user` apaga suas tarefas (verificado via SQL: 1 → 0).
- [x] CHECK constraints de `status` e `priority` presentes na tabela.

## DoD
- [x] Critérios de aceite marcados
- [x] Testes passando — validação via SQL (cascade) + svelte-check; suíte automatizada ainda não existe no projeto
- [x] Sem TODO temporário
- [x] Segurança: foreign_keys ON garantido na conexão
- [x] ADR referenciada: [ADR-003], [ADR-004], [ADR-005]
- [x] files_touched bate com o diff
- [x] Doc: deferida para /archive no fim da feature

[ADR-003]: ../../../adr/ADR-003-custom-table-migration.md
[ADR-004]: ../../../adr/ADR-004-shared-db-connection.md
[ADR-005]: ../../../adr/ADR-005-todo-cascade-delete.md
