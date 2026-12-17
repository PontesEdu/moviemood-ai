# MovieMood AI

App de descoberta de filmes com IA. Projeto de aprendizado de engenharia de software assistida por IA e AI Engineering. Interface e documentação em português do Brasil.

- O quê e por quê: [docs/product/prd.md](docs/product/prd.md) (requisitos RF-XX e RNF-XX).
- Decisões técnicas: [docs/decisions/](docs/decisions/README.md). **Siga os ADRs aceitos.** Para contrariar um, proponha um novo ADR antes de mudar o código.
- Organização do código: [src/modules/README.md](src/modules/README.md).
- **Onde estamos e o que vem a seguir: [docs/roadmap.md](docs/roadmap.md).**
- O que o dono do produto já aprendeu: [docs/learning/aprendizados.md](docs/learning/aprendizados.md).
- Agentes, skills, hooks e regras para criar novos: [docs/ai-workflow.md](docs/ai-workflow.md).

@AGENTS.md

## Ao iniciar uma sessão

1. Leia o [roadmap](docs/roadmap.md) e confira a branch e o estado do Git (`git status`, PRs abertos com `gh pr list`).
2. Resuma em poucas linhas onde paramos e qual é o próximo passo, e confirme com o dono do produto antes de começar.
3. Ao concluir uma etapa, atualize o roadmap no mesmo PR.

## Papéis e forma de trabalho

O dono do produto atua como **product owner e tech lead**: define o que construir, decide e revisa. O Claude implementa. O dono do produto é júnior e está aprendendo, então:

- **Decisões:** antes de escolher biblioteca, padrão ou abordagem relevante, apresente as opções com prós e contras e uma recomendação, e deixe o dono do produto decidir. Decisão difícil de reverter vira ADR (`docs/decisions/`, a partir do `template.md`, atualizando o índice).
- **Ciclo de cada funcionalidade:** ideia → spec (`docs/specs/NNN-nome.md`, com critérios de aceite conferidos na documentação do framework e, se forem comportamento em execução, rodando) → plano aprovado antes de codar → implementação em PR pequeno com testes → verificação → revisão (subagent `revisor` antes de abrir o PR; `/security-review` quando toca autenticação, dados de usuário ou IA) → **o dono do produto usa o app** antes de aprovar o merge → consolidação. Ao fim de cada spec, uma retrospectiva em `docs/retrospectives/`.
- **A `main` é protegida:** só recebe código por PR com o CI (`check`) verde e merge por *squash*. Push direto na `main` é recusado pelo GitHub, assim como pushes com segredos (push protection).
- **Explique no nível das 4 perguntas:** o que foi feito e onde, por que assim, como se sabe que funciona, o que pode dar errado. Aponte o código crítico que vale ler (autorização, segredos, chamadas de IA, acesso a dados). Ensine os conceitos novos com exemplos do próprio projeto.
- **Consolidação:** ao final de cada etapa, registre os conceitos novos em `docs/learning/aprendizados.md` (quem escreve é o Claude).
- Sem mudanças fora do escopo do PR atual. Se encontrar algo, anote e sugira um PR separado.

## Sobre o dono do produto e como ensinar

- Desenvolvedor full stack júnior, estudante de Análise e Desenvolvimento de Sistemas. Já trabalhou com TypeScript, React, Next.js, Node.js, NestJS, Prisma, PostgreSQL, Tailwind, Vitest e Docker (conhece mais o básico que os detalhes). Está se preparando para a certificação AWS Cloud Practitioner.
- Objetivo: tornar-se um desenvolvedor moderno que domina **engenharia de software assistida por IA** (foco principal) e **AI Engineering** (foco complementar), sem pular os fundamentos de engenharia, segurança e metodologia.
- Não quer escrever o código linha por linha nem ler documentação extensa: quer entender os **conceitos, as decisões e os porquês**, e aprender a conduzir a IA.
- Estilo que funciona: explicações em pt-BR, diretas e didáticas, com tabelas comparativas e exemplos do próprio projeto. **Não faça perguntas de exercício nem peça para ele explicar de volta**: explique com clareza e siga em frente. Quando algo não ficar claro, ele pergunta. Perguntas continuam valendo para decisões e aprovações reais.
- Ele pede ajuda para pensar no que fazer e em como fazer: proponha caminhos concretos em vez de perguntas abertas.

## Código convencional

O código precisa ser entendido por um dev pleno que nunca viu o projeto, e aprovado por um sênior sem pedir mudanças.

- Prefira o jeito que a documentação oficial mostra (Next.js, Prisma, Vitest, Zod, shadcn). Código "esperto" é defeito.
- Nada de abstração (fábrica, classe, genérico, camada) sem um segundo uso real. Funções simples e nomes que dizem o que fazem.
- Não mude o design do código só para facilitar o teste quando a ferramenta de teste já resolve (`vi.stubGlobal`, `vi.setSystemTime`, `vi.mock`).
- Regra de código se verifica com a ferramenta feita para isso (ESLint, TypeScript), não com código caseiro.

## Comandos

Gerenciador: **pnpm** (nunca npm ou yarn neste projeto). Node 24.

| Comando | Uso |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm check` | **Todas as verificações:** formatação, lint, tipos e testes |
| `pnpm format` | Formata o código com o Prettier |
| `pnpm test` / `pnpm test:watch` | Vitest: uma vez / contínuo |
| `pnpm test:e2e` | Build + testes E2E (Playwright, pasta `e2e/`) contra a TMDB real. Fora do `pnpm check`; roda no CI |
| `pnpm build` | Build de produção |
| `pnpm db:up` / `pnpm db:down` | Sobe / para o Postgres local (Docker). Precisa estar no ar para `pnpm test` e `pnpm dev` |
| `pnpm db:migrate --name <descricao>` | Cria e aplica uma migração a partir do `prisma/schema.prisma` |
| `pnpm db:studio` | Interface visual para ver os dados |
| `pnpm add <pkg>` / `pnpm add -D <pkg>` | Adicionar dependência (justifique toda dependência nova) |

Antes de abrir um PR: `pnpm check` e `pnpm build` precisam passar.

## Arquitetura

- **Monolito modular por funcionalidade** (ADR-0002): `src/modules/{movies,library,auth,ai}`, com as camadas `components → actions → services → data`. `src/app/` só monta páginas usando os módulos.
- **Next.js 16** com React Compiler e Cache Components: nada é cacheado sem `"use cache"` explícito. Leia a documentação em `node_modules/next/dist/docs/` antes de usar uma API do Next.js.
- **Banco** (ADR-0004): Postgres + Prisma 7 (cliente gerado em `src/generated/prisma`, fora do Git; acesso só por `db` de `@/lib/db`). Toda mudança de schema é uma **migração versionada**. No banco ficam só os IDs de filme da TMDB, nunca cópias dos dados de filme (a TMDB é a fonte da verdade).
- **IA** (ADR-0006): Vercel AI SDK + Anthropic. O modelo de cada funcionalidade é definido **só no registro central de modelos**, nunca com o nome do modelo espalhado pelo código. Não usar o AI Gateway nem outros recursos exclusivos da Vercel (ADR-0003).

## Segurança (regras obrigatórias)

1. **Segredos só no servidor.** Chaves (TMDB, LLM, OAuth, banco) ficam em variáveis de ambiente sem o prefixo `NEXT_PUBLIC_`. Todo arquivo que usa segredos ou acessa banco, TMDB ou LLM começa com `import "server-only"`, para que o build quebre se um componente de cliente importá-lo. Nunca commitar `.env*`; documente as variáveis no `.env.example`, só com os nomes. Variável nova entra em `src/lib/env-schema.ts` e no `.env.example` no mesmo PR, e o código lê segredos só por `env` (`@/lib/env`), nunca direto de `process.env`.
2. **Toda ação, rota ou página que mexe com dados de usuário verifica a sessão no servidor.** Esconder um elemento da interface não é proteção.
3. **O ID do usuário vem sempre da sessão**, nunca de parâmetro, corpo ou URL enviados pelo navegador (proteção contra IDOR).
4. **Valide toda entrada externa com Zod** no ponto de entrada do servidor.
5. **IA:** a entrada do usuário é dado, não instrução (vai separada do prompt do sistema); toda chamada tem `maxOutputTokens` e limite de etapas com ferramentas; a IA só tem acesso a ferramentas de leitura; rotas de IA exigem sessão e respeitam o limite por usuário (RF-14); registre os tokens de cada chamada.

## Testes (ADR-0007)

- Toda funcionalidade chega com testes **no mesmo PR**.
- Autorização, limites de uso e cálculos: **escreva o teste antes do código**.
- Vitest para unidade e integração, com **Postgres real**, nunca mock do Prisma. Os testes usam o banco `moviemood_test` (`.env.test`), nunca o de desenvolvimento. Playwright só para os fluxos críticos.
- **Nenhuma chamada real a LLM nos testes**: use um modelo falso. A qualidade da IA é medida por evals, fora do CI.
- O teste fica ao lado do arquivo testado: `*.test.ts` roda em Node (regras e servidor), `*.test.tsx` roda em navegador simulado (componentes). Componentes de servidor `async` não são suportados pelo Vitest: cubra-os com E2E.
- Nomes de teste em português, descrevendo o comportamento: `"não permite que um usuário remova itens da watchlist de outro"`.
- Teste instável é corrigido ou removido, nunca ignorado.

## UI (ADR-0008)

- Tailwind CSS v4 + shadcn/ui, só tema escuro.
- **Cores, fontes e raios só por design tokens**, definidos num único lugar: `src/app/globals.css`. Nada de valor solto como `#f5b544` ou `bg-[#...]` em componente (uma regra do ESLint em `eslint.config.mjs` reprova). Valor visual repetido vira token.
- Componentes do shadcn/ui: `pnpm dlx shadcn@latest add <nome>`; eles ficam em `src/components/ui/` e são código nosso. Títulos usam `font-heading` (Bricolage Grotesque), textos `font-sans` (Geist).
- Acessibilidade (RNF-06): HTML semântico, navegação por teclado, foco visível, `alt` em imagens, contraste adequado.
- Mobile-first (RNF-07). Textos da interface em pt-BR.

## Git e PRs

- **GitHub Flow:** uma branch por tarefa, a partir da `main` atualizada (`feat/`, `fix/`, `chore/`, `docs/`, `test/`, `refactor/`). PR com CI verde (o GitHub Actions roda `pnpm check` e `pnpm build` em todo PR; rode os dois localmente antes de enviar), revisão do dono do produto e merge por *squash*.
- **Conventional Commits** (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`), um assunto por commit, mensagens em inglês.
- **Sem nenhuma atribuição de IA** em commits e PRs: sem `Co-Authored-By` e sem "Generated with Claude Code".
- Descrição do PR: o que muda, o que ficou fora, como verificar, observações e riscos.
- Nunca fazer merge sem a aprovação explícita do dono do produto.
