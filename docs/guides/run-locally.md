---
title: Rodar localmente
description: Subir o app de autenticação em modo de desenvolvimento.
---

# Rodar localmente

Como subir o app SvelteKit em desenvolvimento e exercitar o fluxo de autenticação.

## Pré-requisitos
- Node 22 LTS
- npm

## Passos

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure o ambiente.** Copie o template e preencha o segredo:
   ```bash
   cp .env.example .env
   ```
   Gere um valor para `BETTER_AUTH_SECRET`:
   ```bash
   npx @better-auth/cli@latest secret   # ou: openssl rand -hex 32
   ```
   Mantenha `BETTER_AUTH_URL=http://localhost:5173` para o dev server.

3. **Crie o schema do banco** (uma vez, antes do primeiro cadastro):
   ```bash
   npm run migrate
   ```
   Cria as tabelas do Better Auth e a tabela `todo`.

4. **Suba o dev server:**
   ```bash
   npm run dev
   ```
   Acesse `http://localhost:5173`.

## Golden path

1. Em `/signup`, crie uma conta (nome, email, senha de ao menos 8 caracteres).
2. Você é redirecionado para `/dashboard`, que mostra seu nome/email.
3. Recarregue a página — a sessão persiste, você continua autenticado.
4. No sidebar, abra **Todo List** (`/todos`): crie tarefas (título + prioridade), mude o status, edite, exclua e filtre pelas abas (Todas / Pendente / Em progresso / Realizado). Suas tarefas são privadas — outra conta não as vê.
5. Clique em logout: a sessão é encerrada e você volta para `/login`.
6. Tente acessar `/dashboard` deslogado — você é redirecionado para `/login`.

## Observações
- Use `localhost` (não `--host` nem IP custom): cookies de sessão podem não ser entregues com host customizado em dev.
- Para persistência entre reinícios de container, veja [Rodar via Docker](./run-with-docker.md).
