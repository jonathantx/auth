---
title: "ADR-005 — Exclusão de tarefas em cascata ao deletar conta (LGPD)"
---

# ADR-005 — Exclusão de tarefas em cascata ao deletar conta (LGPD)

**Status:** Aceito
**Data:** 2026-05-22
**Contexto:** Feature todo-list (docs/changes/feat-2026-05-todo-list)

## Contexto
As tarefas têm uma FK para `user.id` e podem conter dados pessoais (título livre). Quando uma conta é excluída, é preciso definir o destino das tarefas vinculadas — o PRD marca isso como requisito de privacidade (direito de eliminação, LGPD). Registros órfãos (tarefas apontando para um `user` que não existe mais) conflitam com esse direito.

## Decisão
A FK é `todo.userId → user.id ON DELETE CASCADE`. Ao deletar um usuário, suas tarefas são apagadas automaticamente pelo banco. Isso depende de `PRAGMA foreign_keys = ON`, que o SQLite **não** liga por padrão e precisa ser setado por conexão — garantido na conexão compartilhada do [ADR-004].

## Alternativas consideradas
- **SET NULL:** deixaria tarefas sem dono — viola o isolamento por usuário e o direito de eliminação.
- **Soft-delete / hook do better-auth:** mais controle, mas adiciona complexidade e estado a uma feature que não pede retenção; CASCADE no banco é a garantia mais simples e robusta.

## Consequências
**Positivas:**
- Dados pessoais das tarefas são eliminados junto com a conta, alinhado à LGPD.
- Sem registros órfãos; isolamento por usuário preservado.

**Negativas:**
- Operação destrutiva e irreversível (tarefas somem com a conta).
- Depende de `foreign_keys = ON` ativo — se a conexão não setar o pragma, o CASCADE silenciosamente não ocorre.

**Mitigações:**
- Setar `PRAGMA foreign_keys = ON` na conexão compartilhada ([ADR-004]) e cobrir em teste.
- Hoje não há fluxo de exclusão de conta no produto; quando existir, este CASCADE já cobre o caso sem trabalho adicional.

[ADR-004]: ./ADR-004-shared-db-connection.md
