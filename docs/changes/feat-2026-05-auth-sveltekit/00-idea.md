---
title: "Sistema de autenticação com SvelteKit"
type: change
kind: feature
slug: auth-sveltekit
status: draft
external_id: null
created: 2026-05-21
---

# Sistema de autenticação com SvelteKit

> Cadastro, login, logout, proteção de rota e dashboard autenticada, com sessão persistente e dados gravados em SQLite via Docker.

## Problema
Não existe ainda uma base de autenticação no projeto. O objetivo é montar um fluxo de auth completo e funcional ponta a ponta, servindo também como caso real para exercitar o workflow Spec-Driven Development (SDD).

## Quem afeta
O próprio desenvolvedor (dono do projeto). Não há usuários externos — é um projeto de teste/aprendizado da stack e do workflow.

## Workaround atual
Nenhum — a funcionalidade não existe. Hoje seria necessário montar auth manualmente do zero a cada projeto.

## Sucesso parece com
Fluxo completo funcionando localmente:
1. Usuário se cadastra (sign up) e os dados persistem no SQLite.
2. Usuário faz login e recebe uma sessão persistente (sobrevive a reloads).
3. Usuário acessa a dashboard, que mostra estado autenticado.
4. Rotas protegidas redirecionam usuários não autenticados.
5. Usuário faz logout e perde acesso às rotas protegidas.
6. SQLite roda via Docker e mantém os dados entre execuções.

## Urgência
baixa — projeto pessoal de teste do workflow, sem prazo nem dependentes.

## Notas
- **Stack definida:**
  - Frontend: SvelteKit + componentes shadcn-svelte.
  - Auth: framework **Better Auth** (conectado ao backend do próprio app) para acelerar sessão/login/cadastro.
  - Persistência: **SQLite** rodando em **Docker**.
- Foco no golden path funcionando ponta a ponta; rigor de produção (recuperação de senha, MFA, rate limiting, compliance) fica fora do escopo inicial salvo decisão em contrário na SPEC.
- A escolher na fase de SPEC: adapter/ORM entre Better Auth e SQLite (ex: Drizzle), e como o container Docker do SQLite se conecta ao backend SvelteKit.
