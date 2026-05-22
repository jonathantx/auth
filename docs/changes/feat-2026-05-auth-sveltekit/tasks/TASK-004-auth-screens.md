---
type: task
id: TASK-004
slug: auth-sveltekit
spec: ../02-SPEC.md
parallelism: sequential
depends_on: [TASK-003]
status: ready
estimated_complexity: medium
files_touched:
  - src/routes/+page.svelte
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
- [ ] Cadastro cria conta e leva à dashboard; segundo cadastro com mesmo email mostra erro genérico.
- [ ] Login válido leva ao `redirectTo` (validado) ou `/dashboard`; inválido mostra mensagem única.
- [ ] `redirectTo` externo/malicioso é ignorado (cai em `/dashboard`).
- [ ] Botão desabilita durante o submit (sem duplo-envio).
- [ ] Dashboard exibe identidade do usuário; logout encerra a sessão e bloqueia novo acesso a `/dashboard`.
- [ ] Validação inline de senha curta / email malformado no client; revalidado no server.

## DoD
- [ ] Critérios de aceite marcados
- [ ] Fluxo golden path testado manualmente no browser (cadastro→login→dashboard→logout)
- [ ] Sem TODO temporário
- [ ] Segurança: mensagens genéricas (anti-enumeration), redirectTo validado (anti open-redirect), sem log de credenciais
- [ ] ADR referenciada: n/a
- [ ] files_touched bate com o diff
- [ ] Doc: deferida para /archive
