---
title: "SPEC — Sistema de autenticação com SvelteKit"
type: spec
kind: feature
slug: auth-sveltekit
status: validated
approved_by: "Jonathan Teixeira"
approved_at: 2026-05-21
external_id: null
prd: ./01-PRD.md
adrs: [ADR-001, ADR-002]
created: 2026-05-21
---

# SPEC — Sistema de autenticação com SvelteKit

## Decisões de stack
- **App:** SvelteKit (Svelte 5) com `@sveltejs/adapter-node` (necessário para rodar como servidor Node em Docker e ter `hooks.server.ts` ativo). TypeScript.
- **Package manager:** npm. **Runtime:** Node 22 LTS no Docker (evita a quebra de build do `better-sqlite3` em majors muito novos — ver ADR-001). Dev local pode usar o Node instalado.
- **Auth:** Better Auth (`better-auth`), email/senha, sessão por cookie. Integração via `svelteKitHandler` + plugin `sveltekitCookies`. Ver **ADR-001**.
- **Persistência:** `better-sqlite3` direto (`new Database(path)`), sem ORM. Schema gerado pela CLI do Better Auth. Ver **ADR-001**.
- **UI:** shadcn-svelte (CLI `init`/`add`) + Tailwind. Componentes usados: `button`, `input`, `label`, `card`, `alert` (ou `sonner` para toast de erro).
- **Validação:** Zod, schema compartilhado client/server (sign-up e sign-in).
- **Docker:** `docker-compose.app.yml` separado, named volume para o SQLite. Ver **ADR-002**.

## Modelo de dados
Schema criado pela CLI do Better Auth (`generate` → `migrate`) sobre o SQLite vazio. Tabelas padrão do Better Auth:
- **`user`** — id, name, email (unique), emailVerified, image, createdAt, updatedAt.
- **`session`** — id, userId (fk), token, expiresAt, ipAddress, userAgent, createdAt, updatedAt.
- **`account`** — id, userId (fk), providerId, accountId, password (hash), timestamps. (Email/senha grava o hash aqui.)
- **`verification`** — tabela do schema padrão; criada mas **não exercitada** (verificação de email é não-objetivo).

Sem schema custom de negócio nesta feature. Conexão habilita `PRAGMA journal_mode=WAL` e `PRAGMA busy_timeout=5000`.

## Arquitetura

### Componentes novos
- **`src/lib/server/auth.ts`** — instância `betterAuth({...})`: `database: new Database(env.DATABASE_PATH)`, `emailAndPassword: { enabled: true, minPasswordLength: 8 }`, `baseURL`, `secret` (de env), `plugins: [sveltekitCookies(getRequestEvent)]` (último do array). Aplica os PRAGMAs na conexão.
- **`src/lib/auth-client.ts`** — `createAuthClient()` de `better-auth/svelte` (client reativo para signUp/signIn/signOut e estado de sessão).
- **`src/lib/schemas/auth.ts`** — schemas Zod `signUpSchema` (name, email, password ≥ 8) e `signInSchema`, reusados no client e nas server actions.
- **`src/hooks.server.ts`** — `handle`: busca `auth.api.getSession({ headers })`, popula `event.locals.session`/`event.locals.user`, e delega ao `svelteKitHandler({ event, resolve, auth, building })`.
- **`src/app.d.ts`** — tipa `App.Locals` com `session` e `user`.
- **`src/routes/(auth)/login/+page.svelte` + `+page.server.ts`** — formulário de login (shadcn) com `use:enhance`, estado de loading, mensagem genérica de erro; action chama `signInEmail`.
- **`src/routes/(auth)/signup/+page.svelte` + `+page.server.ts`** — formulário de cadastro; action chama `signUpEmail`.
- **`src/routes/(protected)/+layout.server.ts`** — guard: se `!locals.session`, `throw redirect(303, '/login?redirectTo=' + path)`.
- **`src/routes/(protected)/dashboard/+page.svelte` + `+page.server.ts`** — dashboard que mostra `locals.user` (email/nome) e botão de logout (`signOut`).
- **`src/routes/+layout.svelte`** — shell base com Tailwind/shadcn.

### Rotas / endpoints
- Públicas: `/` (landing simples), `/login`, `/signup`.
- Protegidas: `/dashboard` (grupo `(protected)`).
- Better Auth monta seu próprio endpoint (`/api/auth/*`) via o handler — não precisamos escrever rotas para isso.

### Fluxo principal
1. Visitante acessa `/signup`, preenche name/email/senha → action valida com Zod → `auth.api.signUpEmail` cria `user`+`account`, plugin seta cookie de sessão → redirect para `/dashboard`.
2. Em visita futura, `/login` → `signInEmail` valida credenciais, seta cookie → redirect para `redirectTo` (validado) ou `/dashboard`.
3. `hooks.server.ts` lê a sessão a cada request e popula `locals`.
4. `(protected)/+layout.server.ts` barra quem não tem sessão, redirecionando para `/login`.
5. Logout chama `signOut`, limpa cookie/sessão → redirect para `/login`.

## Decisões técnicas
- **Guard server-side** no `+layout.server.ts` do grupo `(protected)` (não no client), eliminando flash de conteúdo protegido.
- **`minPasswordLength: 8`** no Better Auth, espelhado no Zod para mensagens consistentes.
- **Mensagem de erro genérica** ("Email ou senha inválidos") no login — sem distinguir email inexistente de senha errada (anti-enumeration).
- **`redirectTo` validado**: só paths internos (`startsWith('/')` e `!startsWith('//')` e sem `://`); senão cai em `/dashboard`. Evita open-redirect.
- **WAL + busy_timeout** na conexão SQLite para tolerar contenção de escrita.
- **Migração idempotente** no start do container, antes de servir.
- **Segredo (`BETTER_AUTH_SECRET`) e `DATABASE_PATH` via env**, nunca commitados (`.env` no `.gitignore`).

## Edge cases tratados
- **Email já cadastrado** → constraint UNIQUE + mapear erro do `signUpEmail` para mensagem genérica; não confiar em checagem prévia (race).
- **Senha curta / email malformado** → Zod no client (bloqueia submit, feedback inline) e revalidação no server (cliente é bypassável).
- **Credenciais inválidas no login** → mensagem única genérica.
- **Duplo-submit** → `use:enhance` seta `loading`, desabilita botão/inputs até resolver.
- **Acesso a `/dashboard` sem sessão** → redirect no load server-side antes de renderizar (sem flash).
- **Sessão expirada / cookie ausente** → `locals.session` nulo → loads protegidos redirecionam para `/login`.
- **SQLite sem volume** → named volume Docker no diretório de dados (ADR-002).
- **Binário nativo host vs container** → install/rebuild dentro da imagem; sem bind-mount de `node_modules`.
- **Banco vazio sem tabelas** → migração roda no bootstrap, idempotente, antes do primeiro sign-up.
- **Concorrência de escrita** → WAL + busy_timeout.
- **Fora de escopo (não tratar):** rate limit, MFA, reset/troca de senha, verificação de email, rotação avançada de sessão.

## Estratégia de rollback
- **Como desfazer:** feature greenfield isolada na branch `feat/auth-sveltekit`. Rollback = descartar a branch (se não mergeada) ou `git revert -m 1 <merge>` (se mergeada). Reverter remove todos os arquivos do app — não há código legado entrelaçado.
- **Impacto se rollback após X dias:** nenhum relevante. O único dado é o SQLite local de contas de teste do próprio dev — sem usuários reais, sem PII, sem integrações externas. Perda aceitável.
- **Feature flag necessária:** não. A feature *é* o app inteiro; não há comportamento anterior para coexistir com flag.
- **Migration reversível:** sim. Estado-zero = ausência do arquivo/volume. Reverter = apagar o `.sqlite` ou `docker compose -f docker-compose.app.yml down -v`.
- **Backwards compatibility:** não se aplica — greenfield, sem consumidores nem contratos publicados.

## Performance esperada
Sem impacto relevante. App de um usuário, SQLite local; latência dominada por hash de senha (intencional, ordem de centenas de ms) e I/O de disco trivial. WAL cobre a contenção mínima esperada.

## Riscos
- **Build do `better-sqlite3` em Docker** (médio) → fixar Node 22 LTS, instalar toolchain na imagem, rebuild no container. Mitigado por ADR-002.
- **Cookie não entregue em dev com `--host`/IP custom** (baixo) → usar `localhost`; documentar.
- **Migração não rodar antes do primeiro request** (baixo) → bootstrap idempotente no entrypoint antes de servir.
- **Divergência de versão Svelte 5 / shadcn-svelte / Better Auth** (baixo) → travar versões no lockfile; usar CLI oficial de cada um.

## Arquivos a criar/modificar
**Criar (app — scaffold + auth):**
- `package.json`, `package-lock.json`, `svelte.config.js`, `vite.config.ts`, `tsconfig.json`, `.env.example`, `.gitignore`, `.dockerignore`
- `src/app.html`, `src/app.css`, `src/app.d.ts`
- `src/hooks.server.ts`
- `src/lib/server/auth.ts`
- `src/lib/auth-client.ts`
- `src/lib/schemas/auth.ts`
- `src/lib/components/ui/**` (componentes shadcn-svelte gerados)
- `src/routes/+layout.svelte`
- `src/routes/+page.svelte` (landing pública)
- `src/routes/(auth)/login/+page.svelte`, `src/routes/(auth)/login/+page.server.ts`
- `src/routes/(auth)/signup/+page.svelte`, `src/routes/(auth)/signup/+page.server.ts`
- `src/routes/(protected)/+layout.server.ts`
- `src/routes/(protected)/dashboard/+page.svelte`, `src/routes/(protected)/dashboard/+page.server.ts`
- `components.json` (config shadcn-svelte), `tailwind.config.*`/`postcss` conforme setup
- `Dockerfile.app`, `docker-compose.app.yml`, script de bootstrap/migração (ex.: `scripts/migrate.ts` ou comando no entrypoint)

**Modificar:**
- `.gitignore` na raiz (adicionar `.env`, `*.sqlite`, `node_modules` do app) — se necessário consolidar com o existente.

> Observação: como o app é greenfield, a maioria dos arquivos é criação. O `/tasks` deve agrupar: (1) scaffold SvelteKit + Tailwind + shadcn; (2) instância Better Auth + SQLite + migração; (3) hooks + guard + locals; (4) telas login/signup/dashboard; (5) Docker (Dockerfile.app + compose + volume).
