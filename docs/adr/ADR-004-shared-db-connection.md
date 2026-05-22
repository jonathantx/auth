---
title: "ADR-004 — Conexão SQLite compartilhada e camada de acesso a dados"
---

# ADR-004 — Conexão SQLite compartilhada e camada de acesso a dados

**Status:** Aceito
**Data:** 2026-05-22
**Contexto:** Feature todo-list (docs/changes/feat-2026-05-todo-list)

## Contexto
Hoje a conexão `better-sqlite3` é instanciada dentro de `createAuth()` em `src/lib/server/auth.ts` e **não é exposta** — só o objeto `auth` sai do módulo. A feature todo-list precisa de queries SQL próprias contra o mesmo arquivo. Há duas formas: abrir uma segunda conexão dedicada ou compartilhar uma única conexão entre o better-auth e a aplicação.

## Decisão
Extrair um singleton de conexão em `src/lib/server/db.ts` (mesmo `DATABASE_PATH`, mesmos pragmas `journal_mode = WAL`, `busy_timeout = 5000`, e `foreign_keys = ON`). O `auth.ts` passa a receber essa conexão compartilhada. As queries da feature ficam isoladas num módulo repositório (`src/lib/server/todos.ts`) com prepared statements, onde **toda** função recebe e filtra por `userId`. Form actions nunca escrevem SQL inline — sempre via o repo.

## Alternativas consideradas
- **Segunda conexão `better-sqlite3` no mesmo arquivo:** funciona com WAL, mas duplica a configuração de pragmas (risco de divergência, ex.: `foreign_keys` ligado numa e não na outra) e aumenta a contenção de escrita no mesmo processo.
- **SQL inline nas form actions:** espalha o filtro de `userId` por vários pontos, multiplicando o risco de uma query esquecer o isolamento — o ponto mais crítico de segurança da feature.

## Consequências
**Positivas:**
- Pragmas (incluindo `foreign_keys = ON`, necessário para o CASCADE do ADR-005) garantidos num único lugar.
- Isolamento por usuário concentrado e auditável num único módulo repo.

**Negativas:**
- Refatora `auth.ts` (mudança em código de auth já entregue).
- Exige cuidado com ordem de init: a migração custom precisa ter rodado antes do primeiro uso do repo.

**Mitigações:**
- Manter os pragmas idênticos aos que `auth.ts` já usava, para não alterar o comportamento do better-auth.
- Cobrir o isolamento (`WHERE id = ? AND userId = ?`) em teste de feature com duas contas.
