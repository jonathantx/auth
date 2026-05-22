---
title: "ADR-002 - Topologia Docker para o SQLite persistente"
description: "Decisao sobre compose, volume Docker e persistencia SQLite do app."
---

# ADR-002 — Topologia Docker para o SQLite persistente

**Status:** Aceito
**Data:** 2026-05-21
**Contexto:** Feature auth-sveltekit (docs/changes/feat-2026-05-auth-sveltekit)

## Contexto
O PRD exige que os dados de auth (contas/sessões) sobrevivam a reinícios do container. SQLite é um arquivo no filesystem do container; sem volume, todo `docker compose down`/recriação zera os dados. Também há a armadilha do `better-sqlite3` nativo, cujo binário precisa casar com a arquitetura do container (não pode vir do `node_modules` do host macOS/arm64).

## Decisão
- **Um `docker-compose.app.yml` separado** do `docker-compose.sdd.yml` (que serve só a documentação). O app e os docs são ciclos de vida independentes.
- **Serviço único `app`** (SvelteKit em modo Node) com o arquivo SQLite num **named volume** Docker montado num diretório de dados (ex.: `/data`), com `DATABASE_PATH=/data/auth.sqlite`. Monta-se o diretório, não o arquivo (evita problema de inode na recriação).
- **`node_modules` não é bind-mountado** do host; as dependências (incl. `better-sqlite3`) são instaladas e compiladas dentro da imagem, sobre **Node 22 LTS**.
- **Migração do schema** roda no entrypoint/start do container, antes do app servir (idempotente).

## Alternativas consideradas
- **SQLite + app no mesmo `docker-compose.sdd.yml`:** acopla ciclos de vida distintos; descartado.
- **Bind mount do arquivo `.sqlite` do host:** sujeito a problemas de permissão/inode e mistura dado de dev local com container; named volume é mais limpo.
- **Rodar tudo fora de Docker (SQLite local):** contraria o objetivo explícito do PRD de exercitar SQLite em Docker.

## Consequências
**Positivas:**
- Dados persistem entre `down`/`up`; `down -v` é o "reset" explícito.
- Build nativo correto e reproduzível dentro da imagem.

**Negativas:**
- Imagem precisa de toolchain de build (python3/build-base) para compilar `better-sqlite3`.
- Dois arquivos compose para o dev lembrar (app vs docs).

**Mitigações:**
- Documentar os comandos no README da change e no Dockerfile.
- `.dockerignore` cobrindo `node_modules` e o `.sqlite` local.
