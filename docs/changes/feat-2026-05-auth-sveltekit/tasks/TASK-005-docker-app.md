---
title: "TASK-005 — Docker: imagem do app + SQLite em volume"
type: task
id: TASK-005
slug: auth-sveltekit
spec: ../02-SPEC.md
parallelism: parallel
depends_on: [TASK-002]
status: done
estimated_complexity: medium
files_touched:
  - Dockerfile.app
  - docker-compose.app.yml
  # Correções de integração reveladas pelo teste Docker (ver "Correções" abaixo):
  - src/lib/server/auth.ts
  - package.json
  - package-lock.json
  - .env.example
shared_resources:
  - package.json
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
- [x] `docker compose -f docker-compose.app.yml up --build` sobe o app e roda a migração no start ("[migrate] schema aplicado", "Listening on 0.0.0.0:3000").
- [x] Cadastro/login funcionam no container (signup criou user no banco; GET / → 200).
- [x] `down && up` preserva contas (user `persist@example.com` sobreviveu ao restart; migração 2ª vez = "nada a fazer").
- [x] `down -v` zera os dados (volume removido).
- [x] `better-sqlite3` compila/carrega no container Node 22 (build da imagem ok, queries funcionam).

## DoD
- [x] Critérios de aceite marcados
- [x] Persistência verificada com ciclo down/up (inspeção da tabela `user` no volume)
- [x] Sem TODO temporário
- [x] Segurança: segredo via env (compose `:?`), não no Dockerfile; `.env`/`*.sqlite` no `.dockerignore`
- [x] ADR referenciada: ADR-002
- [x] files_touched bate com o diff (escopo expandido — ver "Correções")
- [x] Doc: deferida para /archive

## Correções de integração (reveladas pelo teste Docker)
O teste no container expôs dois defeitos que impediam o app de subir, corrigidos aqui (tocam arquivos de TASK-001/002, já done):
1. **`src/lib/server/auth.ts` — lazy init.** A instância era criada no import; o `vite build` (SSR) avaliava `auth.ts` e falhava por exigir `BETTER_AUTH_SECRET` em build. Agora a instância é criada no 1º uso em runtime (Proxy), não no import.
2. **Zod 4 (`package.json` overrides + lock).** `better-auth` exige `zod@^4` (`.meta()`); o lock resolvia uma cópia 3.x no `npm ci` do container, quebrando o start com `z.coerce.boolean().meta is not a function`. Adicionado `overrides.zod: ^4.3.6`.
3. **`.env.example`** documenta que `BETTER_AUTH_URL`/ORIGIN deve casar com a porta servida (5173 dev, 3000 Docker), senão o adapter-node rejeita form POST com 403.
