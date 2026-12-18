# Roadmap

Onde o projeto está e o que vem a seguir. Atualizado ao final de cada etapa.

**Última atualização:** 2026-12-17

## Situação atual

- **Fase atual:** Fase 3 (Funcionalidades do MVP). A Fase 2 terminou.
- **Último PR mergeado:** #30, contas no servidor (spec 003, PR 1 de 3).
- **Próximo passo:** spec 003, PR 2 de 3: `/entrar`, cabeçalho e "Sair". **Antes, o dono do produto configura o login** seguindo [docs/guias/contas-google-github.md](guias/contas-google-github.md) (sem as variáveis novas, `pnpm dev` não sobe).

## Fases

| Fase | Objetivo | Status |
|---|---|---|
| 0. Descoberta | PRD: visão, requisitos, escopo do MVP | ✅ Concluída ([PRD](product/prd.md)) |
| 1. Arquitetura | Decisões técnicas registradas em ADRs | ✅ Concluída ([ADRs 0001 a 0008](decisions/README.md)) |
| 2. Fundação | Projeto, regras, qualidade, CI, segurança, tokens, banco | ✅ Concluída |
| 3. Funcionalidades do MVP | Fatias verticais, cada uma pelo ciclo spec → plano → PR | 🔄 Próxima |
| 4. Produção | Deploy, monitoramento, custos, limites, evals | ⏳ |
| Depois do MVP | Itens da v2 do PRD: conversa, sessão em grupo, RAG, agentes | ⏳ |

## Fase 2: Fundação (um PR por passo)

| # | Passo | Status |
|---|---|---|
| 1 | Projeto Next.js e estrutura de módulos | ✅ PR #1 |
| 2 | `CLAUDE.md`, roadmap e registro de aprendizados | ✅ PR #2 |
| 3 | Qualidade: Prettier, Vitest, TypeScript mais rigoroso, script `pnpm check` | ✅ PR #3 |
| 4 | Variáveis de ambiente: `.env.example` e validação com Zod | ✅ PR #4 |
| 5 | CI no GitHub Actions (lint, tipos, testes, build), proteção da `main`, push protection de segredos | ✅ PR #5 |
| 6 | Design tokens do MovieMood e shadcn/ui | ✅ PR #7 |
| 7 | Postgres no Docker e Prisma configurado | ✅ PR #8 |

## Fase 3: ordem sugerida das funcionalidades

A ordem será confirmada com o dono do produto. Cada funcionalidade começa por uma spec em `docs/specs/`.

1. Descoberta básica: home, busca e detalhes (RF-01, RF-02, RF-04): [spec 001](specs/001-descoberta-basica.md) ✅
2. Filtros e onde assistir (RF-03, RF-05): [spec 002](specs/002-filtros-e-onde-assistir.md) ✅
3. Contas com Google e GitHub (RF-07): [spec 003](specs/003-contas.md), em revisão
4. Watchlist e "já assisti" (RF-08, RF-09)
5. **"Descreva seu momento"**: primeira funcionalidade de IA (RF-11, RF-12, RF-14)
6. Perfil de cinéfilo (RF-13)
7. Meus serviços de streaming (RF-06, RF-10)

As ferramentas de IA entram quando houver necessidade real. As que estão em uso e as próximas estão em [docs/ai-workflow.md](ai-workflow.md).

## Pendências e lembretes

- **Créditos da API da Anthropic** (cerca de US$ 5, com limite de gasto mensal e chaves separadas por ambiente): necessários só antes da funcionalidade "Descreva seu momento".
- **Contas e chaves externas** a criar quando chegar a hora: token da TMDB, projeto no Neon, credenciais OAuth do Google e do GitHub, projeto na Vercel.
- **Experimento com o GitHub Spec Kit** numa funcionalidade grande, para comparar com o nosso processo.
- **Acessibilidade da busca:** conferir com um leitor de tela (NVDA) se o resultado de cada busca é anunciado; o aviso (`role="status"`) é recriado a cada busca e alguns leitores podem não anunciá-lo. Teste automático não substitui um leitor de tela real: conferir à mão com o NVDA.
- **Contas no deploy (fase 4), levantado na revisão do PR #30:** (1) cadastrar as 6 variáveis da Better Auth na hospedagem antes do primeiro deploy, senão o build para; (2) os endereços de *preview* têm outro domínio: prever `trustedOrigins`/`baseURL` por ambiente, senão o login neles é recusado; (3) o limite de tentativas da Better Auth guarda os contadores na memória, o que pouco protege em serverless: avaliar `rateLimit: { storage: 'database' }`.
- **Hook do `pnpm` com falso positivo:** ele bloqueia comandos que só mencionam a pasta `.pnpm` dentro do `node_modules` (a expressão confunde `.pnpm` com o comando `pnpm`). Corrigir num PR `chore:` pequeno.
- **Aviso de peer dependency do ESLint 10** com plugins do `eslint-config-next`: acompanhar as atualizações.
- **Pasta local:** o dono do produto vai renomear a pasta para `moviemood-ai` mais tarde. O projeto continua no OneDrive por decisão dele.

## Preparar outro computador

1. Instalar o [Node.js](https://nodejs.org) 24.15+, o pnpm (`npm install -g pnpm`), o Git, o [GitHub CLI](https://cli.github.com) (`gh auth login`) e o Docker Desktop.
2. `git clone https://github.com/PontesEdu/moviemood-ai.git` e `pnpm install`.
3. Copiar o `.env.example` para `.env.local` e preencher os valores (o `.env.local` não vai para o GitHub). Subir o banco com `pnpm db:up`.
4. Abrir o Claude Code na pasta do projeto e pedir para continuar de onde paramos. O `CLAUDE.md` orienta a sessão a ler este roadmap.
