# Retrospectiva: spec 002 (filtros e onde assistir)

**Data:** 2026-12-17 · **PRs da spec:** #20 (spec), #21, #22, #23, #24

O objetivo é decidir, com base no que aconteceu, o que continua, o que muda e o que sai antes da spec 003 (contas), a primeira com dados de usuário.

## Resultado

- `/descobrir` com filtros e paginação, atalhos de humor na home, "Onde assistir" nos detalhes e busca sem obscuros. 16 critérios de aceite, todos cobertos.
- 4 PRs de funcionalidade (de +98 a +769 linhas), todos com o CI verde na primeira tentativa.
- Testes: de 77 para 129 de unidade e componente, de 14 para 29 E2E. CI entre 1min27s e 1min51s (uma vez 7min46s, por lentidão externa na instalação do navegador).

## Quem achou cada problema

| Problema | Quem achou | Quando |
|---|---|---|
| Ordenar por nota sem piso de votos só traz filmes com 1 voto e nota 10 | Chamada real à TMDB, na conferência da spec | Spec (#20) |
| A TMDB não passa da página 500, mesmo informando 1001 | Chamada real à TMDB, na conferência da spec | Spec (#20) |
| O "onde assistir" exige crédito à JustWatch, sob pena de perder a API | Documentação da TMDB, na conferência da spec | Spec (#20) |
| Um campo secundário do "onde assistir" podia derrubar a página de detalhes | Revisor | #21 |
| "Hoje" calculado em UTC (diferença de até um dia à noite) | Revisor | #21 (anotado) |
| Sem JavaScript, os resultados não aparecem (streaming); a afirmação errada vinha desde a busca da spec 001 | **E2E com o JavaScript desligado** | #22 |
| Link com página além do total dizia "Nenhum filme", o que era falso | Modo testes do revisor | #22 |
| A TMDB informa 1 página quando não há nenhum resultado (a primeira correção quebrou um teste) | E2E + chamada real à TMDB | #22 |
| Componente com o mesmo nome de um tipo | Revisor (#22); TypeScript (#24, repetido) | #22, #24 |
| Mudança não commitada apagada ao desfazer uma sabotagem com `git checkout` | Claude, na hora (conferindo com `grep`) | #24 |
| Título de seção copiado em vez de reaproveitado | Revisor | #24 |
| — | Revisão por `@claude` no GitHub | Não foi usada |

Nenhum bug de comportamento foi reportado pelo uso do app nesta spec.

## O que funcionou

- **Conferir os critérios antes de aprovar a spec** (passo novo da retrospectiva da spec 001): três problemas reais resolvidos antes de escrever código (piso de votos, limite de páginas, crédito à JustWatch).
- **Chamadas reais à TMDB**, além da documentação: a documentação não dizia o limite de páginas nem o que acontece sem resultados.
- **Modo testes do revisor**: achados reais em todos os PRs, inclusive um bug de produto (página além do total).
- **E2E desde o primeiro PR da spec**: pegou o caso sem JavaScript e o erro de uma correção minha.
- **Sabotagem controlada**: provou que o E2E da busca protege (sem o filtro, ele falhou).
- **PRs na ordem dados → tela**: o PR 1 sem tela deixou os PRs seguintes pequenos e focados.

## O que atrapalhou

- **A conferência leu a documentação, mas não rodou o comportamento.** O caso sem JavaScript (spec 002) e o status 404 (spec 001) têm a mesma causa: comportamento do streaming em tempo de execução, que a leitura de uma página da documentação não mostra.
- **Erros repetidos do Claude:** o mesmo nome para componente e tipo (duas vezes) e o `git checkout` que apagou uma mudança. Os dois foram pegos antes do PR, mas custaram retrabalho.
- **Pendências pequenas acumulando** no roadmap ("hoje" em UTC, tela de erro dos detalhes sem título, validação do link da TMDB).

## Ferramentas de IA: o que fica, o que muda, o que sai

| Ferramenta | Uso real na spec 002 | Proposta |
|---|---|---|
| Revisor (subagent) | Achados em todos os PRs | **Fica** |
| Modo testes do revisor | Achados em todos os PRs, um deles bug de produto | **Fica** |
| Hooks (`.env.local`, `pnpm` no `node_modules`, Prettier) | O do Prettier em todo arquivo; os de proteção não precisaram agir | **Ficam**: são regras que precisam valer sempre |
| `@claude` em comentários | Não usado (segunda spec seguida) | **Fica**: não custa nada parado |
| `/security-review` (nativa) | Ainda não | **Entra na spec 003** (login), como previsto |

Nenhuma ferramenta nova é necessária: os problemas desta spec foram de processo (conferir rodando), não de falta de ferramenta.

## Decisões do dono do produto

| Pergunta | Decisão |
|---|---|
| Mudar o passo de conferência dos critérios? | **Conferir rodando:** critério sobre comportamento em execução (status HTTP, sem JavaScript, cache, navegação) é conferido com um teste rápido antes de aprovar a spec, não só lendo a documentação (`docs/specs/template.md` e ciclo do `CLAUDE.md`) |
| Pendências pequenas | **PR de limpeza antes da spec 003**, para começar contas e segurança com a base limpa |
| Proteção contra os erros repetidos do Claude | **Nenhuma ferramenta nova:** o TypeScript e a conferência já pegaram os dois casos; as lições estão nos aprendizados |

## Pendências levadas para frente

- "Hoje" calculado em UTC (`to-movie.ts` e `discover-params.ts`).
- Tela de erro da página de detalhes sem título (`h1`) e com a mensagem no plural.
- Validar o link do "onde assistir" como URL `https` sem derrubar a página.
- Conferir com o leitor de tela (NVDA) se o resultado da busca é anunciado.
- O tipo `SearchParams` repetido em três componentes.
