---
title: "TASK-004 — Telas: landing, login, signup, dashboard"
type: task
id: TASK-004
slug: auth-sveltekit
spec: ../02-SPEC.md
parallelism: sequential
depends_on: [TASK-003]
status: done
estimated_complexity: medium
files_touched:
  - src/routes/+page.svelte
  - src/lib/server/redirect.ts
  - src/routes/(auth)/login/+page.svelte
  - src/routes/(auth)/login/+page.server.ts
  - src/routes/(auth)/signup/+page.svelte
  - src/routes/(auth)/signup/+page.server.ts
  - src/routes/(protected)/dashboard/+page.svelte
  - src/routes/(protected)/dashboard/+page.server.ts
shared_resources: []
---

# TASK-004 — Telas: landing, login, signup, dashboard

## Objetivo
Construir as telas do fluxo de auth com shadcn-svelte e as server actions de cadastro/login/logout. Serve aos objetivos 1, 3, 5, 7 do PRD (cadastro, logout, dashboard autenticada, UX).

## Pré-condição
TASK-003 concluída (hooks/locals/guard prontos; instância `auth` e schemas Zod da TASK-002 disponíveis).

## Escopo (o que fazer)
- `src/routes/+page.svelte`: landing pública simples com links para login/signup.
- `(auth)/signup`: formulário (name/email/senha) com shadcn + `use:enhance` (estado de loading, desabilita no submit); action valida com `signUpSchema`, chama `auth.api.signUpEmail`, redireciona para `/dashboard`. Email já existente → mensagem genérica.
- `(auth)/login`: formulário com `use:enhance`; action valida com `signInSchema`, chama `signInEmail`; erro → mensagem única "Email ou senha inválidos". Consome `redirectTo` validado (só path interno: começa com `/`, não com `//`, sem `://`; senão `/dashboard`).
- `(protected)/dashboard`: mostra `locals.user` (email/nome) e botão de logout que chama `signOut` e redireciona para `/login`.

## Restrições
- NÃO criar/alterar `+layout.server.ts` do grupo protegido — é da TASK-003.
- NÃO alterar a instância `auth` nem schemas — são da TASK-002.
- NÃO adicionar reset de senha, verificação de email, OAuth (fora de escopo).

## Critérios de aceite
- [x] Cadastro cria conta e leva à dashboard (validado via dev server: signup → cookie → /dashboard 200 com email).
- [x] Login válido seta sessão; inválido mostra mensagem única "Email ou senha inválidos" (validado).
- [x] `redirectTo` externo/malicioso é ignorado (`safeRedirectTo`: //evil, https://x → /dashboard).
- [x] Botão desabilita durante o submit via `use:enhance` + estado `loading` (sem duplo-envio).
- [x] Dashboard exibe identidade do usuário; logout encerra a sessão e bloqueia novo acesso (303 → /login).
- [x] Validação no client (minlength/required/type=email) + revalidação Zod no server.

## DoD
- [x] Critérios de aceite marcados
- [x] Golden path testado no app (dev server via curl): guard→signup→dashboard→login errado/certo→open-redirect→logout→guard
- [x] Sem TODO temporário
- [x] Segurança: mensagens genéricas (anti-enumeration), redirectTo validado (anti open-redirect), sem log de credenciais
- [x] ADR referenciada: n/a
- [x] files_touched bate com o diff (+ `src/lib/server/redirect.ts`, helper de validação reusado por login/signup)
- [x] Doc: deferida para /archive
