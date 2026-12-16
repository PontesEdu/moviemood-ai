# MovieMood AI

[![CI](https://github.com/PontesEdu/moviemood-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/PontesEdu/moviemood-ai/actions/workflows/ci.yml)

**Encontre o filme certo para o seu momento e entenda o seu gosto.**

O MovieMood AI é um app de descoberta de filmes que entende pedidos em linguagem natural (*"estou cansado, quero algo leve, com menos de 2 horas"*), recomenda filmes reais da TMDB explicando cada escolha, e analisa o histórico do usuário para gerar um perfil do seu gosto.

> 🚧 Em desenvolvimento. Este é um projeto de aprendizado de **engenharia de software assistida por IA** e **AI Engineering**: o produto é desenvolvido com o Claude Code como time de engenharia, seguindo um processo documentado de requisitos, decisões de arquitetura, specs, PRs e testes.

## Documentação

- [PRD](docs/product/prd.md): visão, requisitos e escopo do produto.
- [Decisões de arquitetura (ADRs)](docs/decisions/README.md): cada escolha técnica, com as alternativas consideradas e o motivo.
- [Organização do código](src/modules/README.md): módulos e camadas.
- [Como este projeto é construído com IA](docs/ai-workflow.md): o processo, os agentes, as skills e os hooks, e por que cada um existe.

## Stack

| Área | Tecnologia | Decisão |
|---|---|---|
| Framework | Next.js (App Router), React, TypeScript | [ADR-0002](docs/decisions/0002-framework-e-arquitetura.md) |
| Hospedagem | Vercel | [ADR-0003](docs/decisions/0003-hospedagem-e-deploy.md) |
| Banco | PostgreSQL (Neon) + Prisma | [ADR-0004](docs/decisions/0004-banco-de-dados-e-orm.md) |
| Autenticação | Better Auth (Google e GitHub) | [ADR-0005](docs/decisions/0005-autenticacao.md) |
| IA | Vercel AI SDK + Claude | [ADR-0006](docs/decisions/0006-provedor-e-sdk-de-ia.md) |
| Testes | Vitest, Playwright | [ADR-0007](docs/decisions/0007-estrategia-de-testes.md) |
| UI | Tailwind CSS + shadcn/ui | [ADR-0008](docs/decisions/0008-ui-e-design-system.md) |

## Como rodar

Pré-requisitos: [Node.js](https://nodejs.org) 24.15 ou mais novo, na linha 24 (veja o [`.nvmrc`](.nvmrc)), [pnpm](https://pnpm.io) e [Docker](https://www.docker.com/products/docker-desktop/).

```bash
pnpm install
cp .env.example .env.local   # preencha os valores
pnpm db:up                   # Postgres local
pnpm dev
```

Abra [http://localhost:3000](http://localhost:3000). Se faltar alguma variável de ambiente, o app responde erro 500 e o terminal mostra o nome dela.

| Script | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` | Build de produção |
| `pnpm start` | Roda o build de produção |
| `pnpm check` | Roda todas as verificações: formatação, lint, tipos e testes |
| `pnpm format` | Formata o código com Prettier |
| `pnpm lint` | Verifica o código com ESLint |
| `pnpm typecheck` | Confere os tipos com TypeScript |
| `pnpm test` | Roda os testes com Vitest (com o banco no ar) |
| `pnpm db:up` / `pnpm db:down` | Sobe / para o Postgres local |
| `pnpm db:migrate` | Cria e aplica migrações |
| `pnpm db:studio` | Abre o Prisma Studio |

## Créditos

Dados de filmes fornecidos por [TMDB](https://www.themoviedb.org). Este produto usa a API da TMDB, mas não é endossado nem certificado pela TMDB.
