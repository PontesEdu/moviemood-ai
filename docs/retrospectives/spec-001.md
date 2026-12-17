# Retrospectiva: spec 001 (descoberta básica)

**Data:** 2026-12-17 · **PRs da spec:** #9 (spec), #10, #14, #15, #16, #18 · **PRs de apoio:** #11 (convenções), #12, #13 e #17 (ferramentas de IA)

O objetivo é decidir, com base no que aconteceu, o que continua, o que muda e o que sai antes da spec 002.

## Resultado

- Home, busca e detalhes no ar, com os 14 critérios de aceite cobertos: 77 testes de unidade e componente e 14 E2E rodando em todo PR.
- 5 PRs de funcionalidade, nenhum com mais de 650 linhas, todos com o CI verde antes do merge.
- O CI passou de cerca de 25 s para 1min49s (build com dados reais e E2E).

## Quem achou cada problema

| Problema | Quem achou | Quando |
|---|---|---|
| `server-only` faltando, abstração desnecessária, data fora do cache (quebrava o pré-render) | Revisor | PR #10 |
| Build do CI quebraria sem o token da TMDB | Claude, simulando o build antes de abrir o PR | PR #14 |
| Enter durante a espera de 300 ms fazia duas buscas | Revisor | PR #15 |
| Apagar o campo de busca deixava os resultados antigos na tela | **Dono do produto, usando o app** | PR #15 |
| Spec pedia status 404, impossível com o streaming do Next | Claude, lendo a documentação do Next | PR #16 |
| "Semelhantes" irrelevantes (Shrek para Duna) | Claude, olhando a captura de tela | PR #16 |
| O trailer continuava tocando depois de sair da página | **Dono do produto, usando o app** | PR #16 |
| Lacunas de teste (CA-10 sem verificação, fluxos de servidor sem teste) | **Dono do produto** (perguntou), depois o modo testes do revisor | Após o PR #16 |
| Destaque da home e CA-04 sem teste; busca do token incompleta | Modo testes do revisor | PR #18 |
| — | Revisão automática no GitHub | Nada em 6 PRs ("No issues found" em todos) |

## O que funcionou

- **PRs pequenos, um assunto cada:** fáceis de revisar e de reverter.
- **Ler a documentação do Next antes de usar uma API:** evitou três erros que o conhecimento de treino teria cometido (data no pré-render, status 404 com streaming, a página escondida pelo `<Activity>`).
- **O revisor local:** achou algo relevante em quase todo PR. O modo testes se pagou no primeiro uso.
- **O dono do produto usando o app:** achou os dois bugs de comportamento que nenhum teste e nenhuma revisão pegaram.
- **Bug achado vira primeiro um teste que falha:** os três bugs da spec têm teste que reproduz o problema.
- **Sabotagem controlada:** desfazer a correção de propósito provou que os testes E2E protegem.

## O que atrapalhou

- **Erros de execução do Claude:** `pnpm` rodado dentro do `node_modules` (quebrou o ambiente) e o primeiro hook de proteção bloqueando o próprio revisor. Os dois foram corrigidos e cobertos por hook e testes.
- **Spec com critério impossível (CA-08, status 404):** só foi descoberto na implementação. A spec foi escrita sem conferir cada critério na documentação do framework.
- **Sugestões que inventavam demais:** o modo testes propôs infraestrutura nova (`TMDB_API_URL`). Ele agora tem uma regra contra isso.

## Ferramentas de IA: o que fica, o que muda, o que sai

| Ferramenta | Uso real na spec 001 | Proposta |
|---|---|---|
| Revisor (subagent) | Achados relevantes em quase todo PR | **Fica** |
| Modo testes do revisor | 2 usos, 2 conjuntos de lacunas reais | **Fica** |
| Hook e permissão do `.env.local` | Nenhum vazamento; um falso positivo (texto do PR) | **Fica:** é regra de segurança, tem que valer sempre |
| Hook do `pnpm` no `node_modules` | Criado depois do incidente; testado | **Fica** |
| Hook do Prettier | Formatou todo arquivo editado | **Fica** |
| Revisão automática no GitHub | 6 PRs, nenhum achado; consome a cota da assinatura do Claude e cerca de 40 s por PR | Ver decisões abaixo |
| `@claude` em comentários | Nunca usado | **Fica:** não custa nada parado e foi pedido para tirar dúvidas |
| Skill `/entregar-pr` | Nunca chamada; o Claude seguiu os mesmos passos sem ela | Ver decisões abaixo |
| MCP do Playwright | Nunca usado; scripts curtos e depois o E2E bastaram. Conecta em toda sessão e pede aprovação | **Sai** |
| `/code-review`, `/security-review`, `/simplify` (nativas) | Não usadas; não custam nada | Ficam disponíveis; `/security-review` entra na spec 003 (login) |
| Skill `/retrospectiva` (planejada) | Esta retrospectiva foi feita sem ela | **Não criar agora:** este documento vira o modelo; criar a skill só se a segunda retrospectiva repetir o mesmo roteiro |
| Subagent `desafiador` (planejado para a spec 002) | — | Ver decisões abaixo |

## Decisões do dono do produto

| Pergunta | Decisão |
|---|---|
| Revisão automática no GitHub | **Só sob demanda:** a automática saiu; quando quiser uma segunda opinião, comentar `@claude` no PR |
| `/entregar-pr` | **Removida:** o `CLAUDE.md` já descreve o ciclo e as regras de PR |
| MCP do Playwright | **Removido** (`.mcp.json`) |
| `desafiador` na spec 002 | **Não criar agora:** o problema concreto (critério impossível) é resolvido pelo passo de processo abaixo |
| Processo | **Aplicadas as duas mudanças:** a spec confere cada critério na documentação do framework (no `template.md` e no ciclo do `CLAUDE.md`), e o ciclo deixa explícito que o dono do produto usa o app antes de aprovar o merge |

## Pendências levadas para frente

- Tela de erro da página de detalhes sem título (`h1`) e com a mensagem no plural.
- Texto de exemplo do campo de busca cortado em 360 px.
- Conferir com o leitor de tela (NVDA) se o resultado da busca é anunciado.
- Resultados obscuros na busca (filmes com poucos votos): avaliar na spec 002 (filtros).
