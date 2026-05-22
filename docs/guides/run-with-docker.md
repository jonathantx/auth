---
title: Rodar via Docker
description: Subir o app com SQLite em volume persistente via Docker Compose.
---

# Rodar via Docker

Como rodar o app com persistência em SQLite num named volume, de modo que as contas sobrevivam a reinícios do container.

> O app usa um compose próprio (`docker-compose.app.yml`), separado do `docker-compose.sdd.yml` que serve apenas a documentação. Ver [ADR-002](../adr/ADR-002-sqlite-docker-volume.md).

## Pré-requisitos
- Docker + Docker Compose

## Subir

```bash
BETTER_AUTH_SECRET=$(openssl rand -hex 32) \
BETTER_AUTH_URL=http://localhost:3000 \
docker compose -f docker-compose.app.yml up --build
```

O serviço:
- compila `better-sqlite3` dentro da imagem (Node 22-slim, multi-stage);
- roda a migração idempotente do schema antes de servir;
- serve em `http://localhost:3000`;
- grava o SQLite em `/data/auth.sqlite`, montado no named volume `auth_data`.

`BETTER_AUTH_SECRET` é obrigatório (o compose falha sem ele). `BETTER_AUTH_URL` deve casar com a porta servida (`3000`), senão o adapter-node rejeita os POSTs de form com `403`.

## Verificar persistência

```bash
# 1. suba, crie uma conta em http://localhost:3000/signup
# 2. derrube e suba de novo — a conta persiste:
docker compose -f docker-compose.app.yml down
docker compose -f docker-compose.app.yml up

# 3. reset explícito (apaga o volume e zera os dados):
docker compose -f docker-compose.app.yml down -v
```

## Produção

Exporte `BETTER_AUTH_URL` (e `ORIGIN`) coerentes com a origem pública real, senão a checagem de CSRF do adapter-node bloqueia os formulários.
