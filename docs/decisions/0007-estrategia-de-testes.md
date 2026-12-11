# ADR-0007: Estratégia de testes

- **Status:** Aceito
- **Data:** 2026-12-11
- **Requisitos relacionados:** RNF-02, RNF-03, RNF-09, critérios de aceite do PRD
- **Depende de:** ADR-0002 (Next.js), ADR-0004 (Postgres + Prisma), ADR-0005 (autenticação), ADR-0006 (IA)

## Contexto

No MovieMood AI, o código é escrito pelo Claude Code e o dono do produto atua como tech lead: ele não lê cada linha. Isso muda o papel dos testes:

- **Testes são o mecanismo de confiança.** Não é possível revisar linha por linha, mas é possível verificar se o comportamento esperado está garantido.
- **Testes são a especificação executável.** Os nomes dos testes, em português e legíveis, dizem o que o sistema faz. Revisar a lista de testes de um PR é uma forma rápida de revisar o comportamento.
- **Testes são o freio da IA.** Quando a IA altera código, os testes acusam se algo que funcionava quebrou.

O CI precisa rodar os testes em todo PR (RNF-09). O MVP não tem orçamento para chamadas de LLM no CI.

### Conceitos

- **Teste unitário:** testa uma função isolada (ex.: o cálculo das estatísticas do perfil). Rápido e barato.
- **Teste de integração:** testa várias partes juntas (ex.: o serviço da watchlist gravando num banco real). Mais lento e pega mais problemas reais.
- **Teste E2E (ponta a ponta):** um navegador automatizado usa o app como um usuário. O mais realista, e também o mais lento e frágil.
- **Pirâmide × troféu de testes:** a pirâmide clássica diz "muitos unitários, poucos E2E". O "troféu", mais usado em apps web modernos, coloca o **peso maior nos testes de integração**, porque eles dão a melhor relação entre confiança e custo.
- **Mock:** uma peça falsa que substitui algo externo (API, LLM) para o teste ser rápido, previsível e gratuito.
- **Testar IA é diferente:** a resposta de um LLM varia a cada chamada. Por isso separamos:
  - o **código ao redor da IA** (validação, ferramentas, limites, autorização), que é determinístico e testado normalmente, com o modelo substituído por um falso;
  - a **qualidade das respostas da IA**, medida com **evals**: um conjunto de casos de exemplo avaliados periodicamente, fora do CI de cada PR.

## Critérios de decisão

1. Confiança: pegar regressões e falhas de segurança.
2. Custo e velocidade: o CI deve continuar rápido e gratuito.
3. Legibilidade: os testes devem servir como documentação para quem revisa.
4. Mercado e experiência prévia (o dono do produto já usou Vitest em Node).

## Opções consideradas

### Ferramenta de testes unitários e de integração

| Opção | Prós | Contras |
|---|---|---|
| **Vitest** | Rápido, TypeScript e ESM sem configuração extra; API compatível com a do Jest; você já usou | Ecossistema um pouco menor que o do Jest em projetos antigos |
| **Jest** | O mais tradicional, muito comum em projetos existentes | Configuração mais trabalhosa com TypeScript e ESM; mais lento |

### Ferramenta de E2E

| Opção | Prós | Contras |
|---|---|---|
| **Playwright** | Vários navegadores, paralelismo gratuito, ótimo depurador; o mais adotado em projetos novos | Mais um conjunto de conceitos para aprender |
| **Cypress** | Interface interativa agradável | Paralelismo e alguns recursos pagos; perdeu espaço para o Playwright |

### Banco nos testes de integração

| Opção | Prós | Contras |
|---|---|---|
| **Postgres real** (Docker local e no CI) | Testa as restrições de verdade (`UNIQUE`, `CASCADE`, chaves estrangeiras), que são justamente as que protegem os dados | Um pouco mais lento; exige Docker |
| **Mock do Prisma** | Muito rápido | Não testa o banco: as restrições do ADR-0004 ficariam sem verificação |

## Recomendação

**Formato de troféu: Vitest para testes unitários e de integração (com Postgres real), e Playwright para poucos E2E dos fluxos críticos.**

### O que é obrigatório testar

| Camada | O que testar | Tipo |
|---|---|---|
| Regras de negócio | Cálculos (estatísticas do perfil), validações, conversão de filtros | Unitário |
| **Autorização** | **Usuário A nunca lê nem altera dados do usuário B** (proteção contra IDOR), e rotas protegidas recusam quem não tem sessão | Integração, **escrito antes do código** |
| Dados | Watchlist e histórico gravando, lendo e respeitando as restrições do banco | Integração com Postgres real |
| Código de IA | Validação da saída estruturada, ferramentas chamadas corretamente, limite por usuário (RF-14), entrada maliciosa não escapa das regras | Integração com **modelo falso** (o AI SDK oferece modelos de teste) |
| TMDB | A camada de acesso trata erros e respostas vazias | Integração com respostas simuladas |
| Fluxos críticos | Login → adicionar à watchlist; "Descreva seu momento" → ver filmes | E2E (poucos) |
| Qualidade da IA | 15 a 30 pedidos de exemplo com critérios de "boa resposta" | **Eval**, rodado manualmente ou de forma agendada, **fora do CI de cada PR** |

### Regras

1. **Toda funcionalidade chega com testes no mesmo PR.** Sem testes, o PR não está pronto (*definition of done*).
2. **Testes primeiro nas regras críticas:** autorização, limite de uso e cálculos. Para quem não escreve o código, o teste é a forma mais precisa de dizer à IA o que é "certo".
3. **Nomes de testes em português, descrevendo comportamento:** `"não permite que um usuário remova itens da watchlist de outro"`, e não `"test delete 2"`.
4. **Nenhuma chamada real a LLM no CI.** O modelo é sempre falso nos testes; chamadas reais só nos evals.
5. **Sem meta de cobertura em porcentagem.** Uma meta de porcentagem incentiva testes inúteis. A régua é a tabela "o que é obrigatório testar".
6. **Testes que falham às vezes (instáveis) são corrigidos ou removidos.** Um teste instável ensina o time a ignorar o CI.

## Decisão

Formato de **troféu**: **Vitest** para testes unitários e de integração (com **Postgres real**), **Playwright** para poucos E2E dos fluxos críticos, **modelo de IA falso** em todo teste do CI e **evals** fora do CI. Valem as seis regras da recomendação.

## Consequências

- **Positivas:** confiança para aceitar código gerado por IA; os testes servem de documentação; as regras de segurança dos ADRs anteriores passam a ser verificadas automaticamente.
- **Negativas e riscos aceitos:** CI mais lento por causa do Postgres real e do Playwright; mais código de teste para manter.
- **O que faria esta decisão ser revista:** CI lento a ponto de atrapalhar o fluxo, ou testes E2E instáveis demais.
