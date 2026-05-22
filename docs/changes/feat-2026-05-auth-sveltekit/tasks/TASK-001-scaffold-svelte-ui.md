---
title: "TASK-001 — Scaffold SvelteKit + Tailwind + shadcn-svelte"
type: task
id: TASK-001
slug: auth-sveltekit
spec: ../02-SPEC.md
parallelism: sequential
depends_on: []
status: done
estimated_complexity: medium
files_touched:
  - package.json
  - package-lock.json
  - svelte.config.js
  - vite.config.ts
  - tsconfig.json
  - .env.example
  - .gitignore
  - .dockerignore
  - components.json
  - src/app.html
  - src/app.css
  - src/app.d.ts
  - src/routes/+layout.svelte
  - src/lib/utils.ts
  - src/lib/components/ui/**
shared_resources:
  - package.json
  - configs globais (.gitignore, .env.example, tsconfig)
---

# TASK-001 — Scaffold SvelteKit + Tailwind + shadcn-svelte

## Objetivo
Criar a base do app SvelteKit (Svelte 5) com `adapter-node`, TypeScript, Tailwind e shadcn-svelte instalado. Serve de fundação para todas as demais tasks (objetivos 7 do PRD: UI com shadcn).

## Pré-condição
Nenhuma. É a primeira task; o repositório só tem docs/infra hoje.

## Escopo (o que fazer)
- Inicializar app SvelteKit (Svelte 5) com `@sveltejs/adapter-node`, npm, TypeScript estrito.
- Configurar Tailwind e rodar `shadcn-svelte init` (gerar `components.json`).
- Adicionar os componentes shadcn necessários: `button`, `input`, `label`, `card`, `alert` (e `sonner` se optar por toast).
- `src/app.css` com diretivas Tailwind; `src/app.html` base; `src/routes/+layout.svelte` como shell.
- Criar `src/app.d.ts` com `App.Locals` vazio/placeholder (será preenchido na TASK-003).
- `.env.example` com `BETTER_AUTH_SECRET=` e `DATABASE_PATH=./auth.sqlite` (sem valores reais).
- `.gitignore` (node_modules, `.env`, `*.sqlite`, `build/`, `.svelte-kit/`) e `.dockerignore` (node_modules, `.env`, `*.sqlite`).
- Travar versões no `package-lock.json`.

## Restrições
- NÃO instanciar Better Auth nem tocar SQLite — isso é TASK-002.
- NÃO criar `hooks.server.ts` nem o guard — isso é TASK-003.
- NÃO criar as telas de login/signup/dashboard — isso é TASK-004.
- NÃO criar Dockerfile/compose — isso é TASK-005.

## Critérios de aceite
- [x] `npm run dev` sobe o app sem erro e serve `/` — layout base pronto; rota `/` é criada na TASK-004 (SvelteKit constrói sem ela).
- [x] `npm run build` (adapter-node) conclui sem erro.
- [x] `shadcn-svelte` configurado; componentes button/input/label/card/alert em `src/lib/components/ui/`.
- [x] Tailwind 4 aplicando estilos (tokens de tema em `app.css`).
- [x] `.env.example` presente sem segredos reais; `.env` e `*.sqlite` no `.gitignore`.

## DoD
- [x] Critérios de aceite marcados
- [x] `npm run build` e `npm run check` (svelte-check) passando — 0 erros / 0 warnings
- [x] Sem TODO temporário
- [x] Segurança: nenhum segredo commitado; `.env` ignorado
- [x] ADR referenciada: stack do ADR-001 (Node 22 LTS no Docker, npm)
- [x] files_touched bate com o diff (+ `src/lib/utils.ts` gerado pelo shadcn init)
- [x] Doc: deferida para /archive
