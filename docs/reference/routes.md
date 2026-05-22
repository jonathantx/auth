---
title: Rotas
description: Rotas públicas e protegidas do app, e o endpoint montado pelo Better Auth.
---

# Rotas

Mapa das rotas do app SvelteKit, introduzidas pela feature [auth-sveltekit](../changes/feat-2026-05-auth-sveltekit/README.md).

## Públicas

| Rota | Tipo | Descrição |
|---|---|---|
| `/` | página | Landing pública com links para login e signup. |
| `/login` | página + form action | Formulário de login. A action chama `signInEmail`; em caso de falha retorna a mensagem genérica "Email ou senha inválidos". Aceita `redirectTo` (validado contra open-redirect). |
| `/signup` | página + form action | Formulário de cadastro (name, email, senha ≥ 8). A action valida com Zod e chama `signUpEmail`; em sucesso cria a sessão e redireciona. |

## Protegidas

Agrupadas em `(protected)`, com guard server-side em `(protected)/+layout.server.ts`: sem sessão válida, redireciona `303` para `/login?redirectTo=<path>`. Todas compartilham o `(protected)/+layout.svelte`, que renderiza um sidebar de navegação persistente (Dashboard, Todo List).

| Rota | Tipo | Descrição |
|---|---|---|
| `/dashboard` | página + form action | Exibe nome/email do usuário autenticado. A action `?/logout` chama `signOut` e limpa o cookie de sessão no servidor. |
| `/todos` | página + form actions | Lista de tarefas do usuário logado, com filtro por status via querystring (`?status=pendente\|em_progresso\|realizado`). Actions: `?/create`, `?/update`, `?/updateStatus`, `?/delete` — todas validam com Zod e filtram pelo usuário da sessão (isolamento por usuário). Introduzida pela feature [todo-list](../changes/feat-2026-05-todo-list/README.md). |

## Endpoint do Better Auth

| Rota | Descrição |
|---|---|
| `/api/auth/*` | Montado automaticamente pelo `svelteKitHandler` em `hooks.server.ts`. Não há rotas escritas à mão para isso. |
