---
title: "ADR-003 - Migration de tabelas custom fora do better-auth"
description: "Decisao sobre migrations SQL idempotentes para tabelas de dominio fora do schema do Better Auth."
---

# ADR-003 — Migration de tabelas custom fora do better-auth

**Status:** Aceito
**Data:** 2026-05-22
**Contexto:** Feature todo-list (docs/changes/feat-2026-05-todo-list)

## Contexto
O schema do banco hoje é gerenciado integralmente pelo better-auth via `getMigrations` em `scripts/migrate.ts`. O better-auth só conhece e versiona as tabelas dele (`user`, `session`, `account`, `verification`) — tabelas de domínio da aplicação, como `todo`, ficam fora desse fluxo. Precisamos de um padrão para criar e evoluir tabelas custom sem acoplá-las ao ciclo do better-auth, e sem introduzir um ORM completo.

## Decisão
Tabelas custom são criadas por SQL idempotente (`CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`) num script de migração próprio, encadeado no comando `npm run migrate` **depois** da migração do better-auth. O script reusa o padrão de `scripts/migrate.ts` (Node puro, `loadLocalEnv`, mesma conexão/pragmas). Migração é explícita (rodada no deploy/migrate), nunca lazy por request.

## Alternativas consideradas
- **Introduzir Drizzle/ORM com migration runner:** poder e versionamento, mas adiciona dependência pesada e um segundo modelo mental de schema sobre um projeto que hoje é SQL direto — desproporcional para uma tabela.
- **SQL idempotente solto no boot do servidor (runtime):** simples, mas mistura migração com inicialização de request e dificulta controle de ordem; o projeto já tem um passo de migrate explícito.

## Consequências
**Positivas:**
- Padrão claro e replicável para qualquer tabela de domínio futura.
- Sem peso de ORM; mantém o estilo SQL-direto do projeto.

**Negativas:**
- Dois "donos" de schema no mesmo arquivo SQLite (better-auth + migrations custom) — exige disciplina de ordenação.
- Idempotência via `IF NOT EXISTS` não versiona alterações de coluna futuras (ALTER) — se a evolução ficar complexa, reavaliar um runner com tabela de controle.

**Mitigações:**
- Encadear a migração custom sempre após a do better-auth no mesmo comando `migrate`.
- Documentar que `ALTER`/evolução de coluna exigirá revisitar esta decisão.
