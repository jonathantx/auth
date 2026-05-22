---
type: task
id: TASK-005
slug: auth-sveltekit
spec: ../02-SPEC.md
parallelism: parallel
depends_on: [TASK-002]
status: ready
estimated_complexity: medium
files_touched:
  - Dockerfile.app
  - docker-compose.app.yml
shared_resources: []
---

# TASK-005 — Docker: imagem do app + SQLite em volume

## Objetivo
Empacotar o app em Docker com SQLite persistente em named volume e build nativo correto do `better-sqlite3`. Materializa ADR-002. Serve ao objetivo 6 do PRD (persistência sobrevive a reinícios).

## Pré-condição
TASK-002 concluída (existe app com instância de auth e script de migração `npm run migrate` para o entrypoint chamar). Pode rodar em paralelo à TASK-003.

## Escopo (o que fazer)
- `Dockerfile.app`: base Node 22 LTS; instalar toolchain de build (python3/build-base) para compilar `better-sqlite3`; `npm install` + build dentro da imagem (sem bind-mount de `node_modules`); `npm run build` (adapter-node). Entrypoint roda `npm run migrate` (idempotente) antes de iniciar o servidor Node.
- `docker-compose.app.yml`: serviço `app` separado do `docker-compose.sdd.yml`; named volume montado no diretório de dados (ex.: `/data`), com `DATABASE_PATH=/data/auth.sqlite`; expõe a porta do app; passa `BETTER_AUTH_SECRET` via env.

## Restrições
- NÃO modificar `docker-compose.sdd.yml`, `Dockerfile.fumadocs` nem `Dockerfile.scalar`.
- NÃO criar `.dockerignore`/`.env.example` — já criados na TASK-001.
- NÃO alterar código do app — só empacotamento.

## Critérios de aceite
- [ ] `docker compose -f docker-compose.app.yml up --build` sobe o app e roda a migração no start.
- [ ] Cadastro/login funcionam no container.
- [ ] `docker compose -f docker-compose.app.yml down && up` preserva contas/sessões (volume persistente).
- [ ] `down -v` zera os dados (reset explícito).
- [ ] `better-sqlite3` compila e carrega dentro do container (sem mismatch de binário).

## DoD
- [ ] Critérios de aceite marcados
- [ ] Persistência verificada com ciclo down/up
- [ ] Sem TODO temporário
- [ ] Segurança: segredo via env, não no Dockerfile; `.env`/`*.sqlite` no `.dockerignore`
- [ ] ADR referenciada: ADR-002
- [ ] files_touched bate com o diff
- [ ] Doc: deferida para /archive
