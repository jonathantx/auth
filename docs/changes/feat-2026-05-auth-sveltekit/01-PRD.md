---
title: "PRD — Sistema de autenticação com SvelteKit"
type: prd
kind: feature
slug: auth-sveltekit
status: approved
external_id: null
idea: ./00-idea.md
created: 2026-05-21
approved_by: "Jonathan Teixeira"
approved_at: 2026-05-21
---

# PRD — Sistema de autenticação com SvelteKit

> Entrega um fluxo de autenticação completo (cadastro, login, logout, sessão persistente, proteção de rota e dashboard) num app SvelteKit, com dados gravados em SQLite via Docker — para o próprio desenvolvedor exercitar o workflow Spec-Driven Development numa feature realista.

## Problema
O projeto ainda não tem aplicação executável: o repositório contém apenas a infraestrutura de documentação (Fumadocs/Scalar) e a estrutura de workflow SDD. Não existe app SvelteKit, nem qualquer noção de identidade de usuário, sessão ou persistência. Para validar o workflow de ponta a ponta — e ter uma base de autenticação reaproveitável — é preciso construir esse fluxo do zero como primeira feature real.

## Usuários afetados
- **O próprio desenvolvedor (dono do projeto).** Não há usuários externos nem dados reais de terceiros.
- Impacto no sistema: o app deixa de ser totalmente aberto/stateless e passa a distinguir "usuário autenticado" de "anônimo". Isso vira pré-requisito de qualquer evolução futura que dependa de identidade (dados por usuário, preferências, etc.).

## Objetivos
1. Usuário consegue se **cadastrar** (email + senha) e os dados persistem.
2. Usuário consegue **fazer login** e recebe uma **sessão persistente** que sobrevive a reloads e reinícios do navegador.
3. Usuário consegue **fazer logout** e perde acesso às áreas protegidas.
4. **Rotas protegidas** (ex.: `/dashboard`) redirecionam visitantes não autenticados para o login.
5. Existe uma **dashboard** que confirma visualmente o estado autenticado (ex.: mostra o email/nome do usuário logado).
6. A persistência roda em **SQLite dentro de Docker**, com os dados **sobrevivendo a reinícios** do container (volume persistente).
7. A interface usa **componentes shadcn-svelte**, com feedback básico de UX (erro de login, validação de formulário, estado de loading).

## Não-objetivos
- Recuperação/reset de senha por email.
- Verificação de email (confirmação de conta).
- Autenticação multifator (MFA/2FA) ou passkeys.
- Login social/OAuth (Google, GitHub, etc.).
- Rate limiting, proteção anti-bruteforce, captcha.
- Papéis/permissões (RBAC), múltiplos níveis de acesso.
- Conformidade legal (LGPD/consentimento/política de privacidade), trilha de auditoria, SOC2 — não se aplicam a um projeto pessoal de teste sem dados de terceiros.
- Deploy em produção / HTTPS gerenciado — o foco é funcionar localmente.

## Critérios de aceite
- A partir de um banco vazio, é possível criar uma conta nova pela tela de cadastro e, em seguida, autenticar com as mesmas credenciais.
- Após o login, ao recarregar a página (ou reabrir o navegador), o usuário continua autenticado sem precisar logar de novo.
- Acessar uma rota protegida sem sessão válida redireciona para a tela de login; após autenticar, o usuário chega à dashboard.
- A dashboard exibe alguma informação que comprova a identidade do usuário logado.
- Acionar logout encerra a sessão; tentar acessar a rota protegida em seguida volta a redirecionar para o login.
- Derrubar e subir novamente o container (`docker compose down` / `up`) preserva as contas e sessões já criadas.
- Não há vazamento de credenciais em logs; a senha é armazenada com hash (nunca em texto puro).

## Métricas de sucesso
- Fluro golden path (cadastro → login → dashboard → logout) executável manualmente sem erro, ponta a ponta.
- Zero relogin forçado após reload ou reinício do container (dentro da validade da sessão).
- Como é projeto pessoal de teste, **não há metas quantitativas de adoção** — o sucesso é qualitativo: o workflow SDD foi exercitado numa feature completa e a base de auth ficou reaproveitável. [a confirmar se o dev quer alguma meta extra]

## Restrições legais e operacionais
- **LGPD / consentimento / política de privacidade:** não se aplicam — sem usuários externos nem dados pessoais reais.
- **Auditoria / compliance enterprise:** não se aplicam.
- **Higiene mínima que vale mesmo aqui (não é compliance, é não atirar no próprio pé):** hash de senha (não implementar criptografia caseira — usar o padrão do framework); cookie de sessão `httpOnly` + `sameSite`; `secure` quando em HTTPS; nunca logar senha/token/cookie; manter o segredo de auth fora do Git (`.env` não commitado).
- **Operacional:** o SQLite precisa de volume Docker persistente, senão cada recriação do container apaga contas e sessões.

## Achados da pesquisa

**Codebase (precedentes e contexto):**
- O app SvelteKit **ainda não existe** — não há `package.json`, `svelte.config.js`, `vite.config` nem `src/routes` na raiz. A feature começa do zero.
- A única infra Docker existente é `docker-compose.sdd.yml`, que sobe **apenas a documentação** (Fumadocs na porta 8801 e Scalar na 8802) — não há serviço de app nem de SQLite.
- A documentação roda em **Fumadocs (Next.js 16 + React 19)** em `docs-fumadocs/` — é só para servir docs, não é o app de produção e não dita a stack do app.
- Não há nenhum fluxo de auth, sessão ou persistência pré-existente (grep por "auth/session/login/sqlite/drizzle/better-auth" só achou a própria `00-idea.md`).
- A `constitution.md` é um template genérico (regras de SDD/segurança) e **não fixa** package manager, tsconfig ou estrutura de pastas do app — essas decisões estão em aberto.
- Não há ADRs ainda (`docs/adr/` vazio) — a SPEC pode inaugurar a numeração.

**Boas práticas / expectativas de usuário:**
- Better Auth + SvelteKit é caminho **maduro e recomendado** em 2026 (handler em `hooks.server.ts`, client reativo via `better-auth/svelte`); há inclusive um add-on oficial do Svelte CLI (`sv`) para Better Auth — sinal forte de maturidade.
- shadcn-svelte está **estável**, suporta Svelte 5 e tem CLI de registry (`init`/`add`) como forma recomendada de puxar componentes.
- Armadilhas de UX a cobrir no mínimo: mensagem de erro de login (preferir genérica "email ou senha inválidos"), estado de loading no submit (evitar duplo-envio), redirect pós-login confiável (idealmente respeitando um `redirectTo`), validação de formulário antes do servidor, e evitar "flash" de conteúdo protegido (resolver o guard no load server-side, não só no client).
- Armadilhas de infra: `better-sqlite3` é módulo **nativo** — instalar dentro do container (binário casa com a arch), manter em `dependencies`, e fixar um Node LTS estável (há quebra de build nos majors mais novos); SQLite em Docker exige **volume** para persistir.
- Cookies do SvelteKit já vêm `httpOnly`/`secure: true` por padrão, com exceção automática de `secure: false` em `localhost` (dev funciona sem flags); usar `--host`/IP custom pode quebrar a entrega do cookie.

**Soluções externas candidatas (para o /spec avaliar):**
- **Better Auth** (escolha indicada na idea) — TypeScript-first, self-hostable, OSS/grátis, suporte amplo a frameworks incl. SvelteKit, email/senha nativo. Bem alinhado a SQLite self-hosted em Docker.
- **Adapter de persistência:** a doc do Better Auth recomenda o driver **`better-sqlite3` direto** ("Recommended"); Drizzle e Kysely são adapters suportados, porém opcionais — para projeto pessoal, o driver direto é o de menor fricção. (Decisão final na SPEC.)
- **Auth.js / `@auth/sveltekit`** — OSS grátis, suporte oficial SvelteKit, maduro mas opinativo e mais difícil de estender; bom se o foco fosse OAuth.
- **Lucia** — **descontinuada como pacote** (v3 deprecada ~mar/2025; hoje é material de aprendizado, não dependência mantida). Não escolher para trabalho novo.
- **Clerk** — auth gerenciado/SaaS pago (free tier ~10k MAU); menos código, mas vendor-hosted e custo escala com usuários — overkill para app pessoal self-hosted com SQLite.
- **Supabase Auth** — auth gerenciado acoplado a Postgres (free tier ~50k MAU); conflita com a meta "SQLite em Docker" (é Postgres/hosted-centric).

## Decisões em aberto (para o /spec resolver)
- Adapter de persistência: `better-sqlite3` direto (recomendado) vs Drizzle vs Kysely.
- Usar o add-on do Svelte CLI (`sv add better-auth`) para scaffolding, ou montar manualmente.
- Package manager e versão de Node LTS a fixar (cuidado com a quebra de build do `better-sqlite3` em Node muito novo).
- Topologia Docker: app + SQLite no mesmo container vs SQLite só como volume; nome/estratégia do volume persistente; um `docker-compose.app.yml` separado do `docker-compose.sdd.yml`.
- Estrutura de rotas públicas vs protegidas e onde colocar o guard (`hooks.server.ts` + load server-side).
- Política de senha mínima (comprimento) e formato das mensagens de erro.
- Inaugurar `docs/adr/` com um ADR registrando a escolha de framework/adapter de auth (a constitution pede ADR para decisões de segurança).
