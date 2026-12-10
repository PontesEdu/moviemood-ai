# PRD: MovieMood AI

| Campo | Valor |
|---|---|
| Status | Rascunho v0.1 (em revisão) |
| Dono do produto | Eduardo Pontes |
| Última atualização | 2026-12-10 |
| Próximo passo | Revisão do PRD → Fase 1 (decisões de arquitetura) |

> **O que é um PRD:** o *Product Requirements Document* descreve **o que** vamos construir e **por quê**. Ele não descreve **como** (isso fica nos ADRs e nas specs). Se uma discussão técnica começar a mudar o que o produto faz, o PRD é atualizado primeiro.

---

## 1. Visão

**Encontre o filme certo para o seu momento e entenda o seu gosto.**

O MovieMood AI é uma nova versão do MovieMood: um app de descoberta de filmes com a mesma proposta de "escolher pelo humor", agora com design, busca e filtros melhores, contas de usuário e uma camada de inteligência artificial que entende pedidos em linguagem natural e aprende com o histórico do usuário.

## 2. Problema

- As pessoas gastam mais tempo **escolhendo** um filme do que assistindo.
- Filtros por gênero são pobres demais para pedidos reais, como *"estou cansado, quero algo leve mas não bobo, com menos de 2 horas"*.
- Mesmo depois de achar um filme, ainda falta saber **onde assistir**.
- Listas de "quero ver" ficam esquecidas, e o usuário não tem uma visão do próprio gosto.

## 3. Objetivos

### 3.1 Objetivos de produto

1. O usuário encontra um filme que quer assistir em **menos de 1 minuto**.
2. Recomendações de IA **sempre apontam para filmes reais** (existentes na TMDB) e explicam **por que** combinam com o pedido.
3. O usuário consegue organizar o que quer ver e o que já viu, e recebe insights sobre o próprio gosto.

### 3.2 Objetivos de aprendizado

Este é um projeto de aprendizado. Cada funcionalidade foi escolhida também pelo que ensina:

| Área | O que o projeto deve exercitar |
|---|---|
| Engenharia de software | Requisitos, arquitetura, ADRs, modelagem de dados, autenticação, testes, CI/CD, segurança, deploy |
| AI-assisted development | Claude Code como time de engenharia: CLAUDE.md, plan mode, specs, revisão, subagents, skills, hooks, MCP |
| AI Engineering | API de LLM, structured output, tool calling, streaming, contexto, IA sobre dados do próprio sistema, custos, avaliação |

### 3.3 Como saberemos que deu certo

- Os critérios de aceite de cada funcionalidade do MVP são atendidos e cobertos por testes.
- O app está publicado e acessível por URL.
- Cada decisão técnica relevante tem um ADR.
- O dono do produto consegue explicar a arquitetura, os fluxos de dados e os riscos de cada parte.

## 4. Usuários

**Persona principal: "o indeciso do fim do dia".** 20 a 40 anos, assina 1 a 3 serviços de streaming, quer relaxar à noite e não quer passar 20 minutos rolando catálogo. Usa principalmente o celular, às vezes o notebook. Fala português.

**Persona secundária: "o cinéfilo organizado".** Gosta de registrar o que assistiu, dar notas e descobrir padrões no próprio gosto.

## 5. Escopo do MVP: requisitos funcionais

Prioridade: **P0** = obrigatório no MVP, **P1** = desejável no MVP (entra se der tempo).

### Descoberta (a nova versão do que o MovieMood já fazia)

| ID | Requisito | Prioridade | Evolução em relação ao MovieMood antigo |
|---|---|---|---|
| RF-01 | **Home** com destaque da semana, atalhos de humor e listas (em alta, mais bem avaliados) | P0 | Mais listas e design renovado |
| RF-02 | **Busca por título** com resultados enquanto digita, e estado na URL (compartilhável) | P0 | Busca mais rápida e tolerante |
| RF-03 | **Filtros**: gênero, ano ou década, duração, nota mínima e ordenação, combináveis e refletidos na URL | P0 | Mais filtros (duração, nota mínima, década) |
| RF-04 | **Detalhes do filme**: sinopse, nota, duração, gêneros, elenco principal, trailer e filmes semelhantes | P0 | Elenco, trailer e semelhantes são novos |
| RF-05 | **Onde assistir**: serviços de streaming disponíveis no Brasil para o filme | P0 | Novo |
| RF-06 | **Filtro "nos meus serviços"**: mostrar só o que está nos streamings que o usuário assina | P1 | Novo |

### Contas e biblioteca pessoal

| ID | Requisito | Prioridade |
|---|---|---|
| RF-07 | **Criar conta, entrar e sair.** Navegar sem conta continua possível; salvar exige conta | P0 |
| RF-08 | **Watchlist** ("quero ver") salva na conta, disponível em qualquer dispositivo | P0 |
| RF-09 | **"Já assisti"** com nota de 1 a 5 e data | P0 |
| RF-10 | **Meus serviços de streaming** salvos no perfil (alimenta o RF-06) | P1 |

### Inteligência artificial

| ID | Requisito | Prioridade |
|---|---|---|
| RF-11 | **"Descreva seu momento"**: o usuário escreve em texto livre e recebe de 3 a 6 filmes **reais**, cada um com uma frase explicando por que combina | P0 |
| RF-12 | Os resultados do RF-11 mostram **quais filtros a IA entendeu** (ex.: *comédia · menos de 2h · leve*), e o usuário pode ajustar esses filtros manualmente | P0 |
| RF-13 | **Perfil de cinéfilo**: a partir do histórico ("já assisti" e notas), a IA gera um resumo do gosto do usuário, estatísticas e 3 sugestões personalizadas | P0 |
| RF-14 | Limite de uso das funcionalidades de IA por usuário (ex.: X pedidos por dia), com mensagem clara ao atingir o limite | P0 |

### Critérios de aceite resumidos das funcionalidades de IA

Os critérios detalhados ficam nas specs de cada funcionalidade.

- **RF-11:** todo filme retornado existe na TMDB e tem link para a página de detalhes; se o pedido não tiver relação com filmes, o app responde educadamente sem gastar uma busca; o pedido demora no máximo ~10 s, com indicador de carregamento.
- **RF-13:** só fica disponível com pelo menos 5 filmes avaliados; o texto é baseado nos dados reais do usuário (nada de estatísticas inventadas).

## 6. Requisitos não funcionais

| ID | Categoria | Requisito |
|---|---|---|
| RNF-01 | Segurança | Chaves de API (TMDB, LLM) **nunca** chegam ao navegador; todas as chamadas externas passam pelo servidor |
| RNF-02 | Segurança | Senhas e sessões seguem boas práticas (sem senha em texto puro, cookies seguros); dados de um usuário nunca ficam visíveis para outro |
| RNF-03 | Segurança de IA | Entradas do usuário são tratadas como não confiáveis (proteção contra prompt injection); a IA só executa as ferramentas permitidas |
| RNF-04 | Custo | Hospedagem e banco em planos gratuitos no MVP; gasto com LLM limitado por usuário (RF-14) e por um teto mensal no provedor |
| RNF-05 | Performance | Páginas de descoberta carregam rápido em celular (meta: LCP < 2,5 s); respostas da TMDB usam cache |
| RNF-06 | Acessibilidade | Navegação por teclado, HTML semântico, contraste adequado (alvo: WCAG 2.2 AA) |
| RNF-07 | Responsividade | Funciona bem do celular ao desktop (mobile-first) |
| RNF-08 | Privacidade | Coletar só o necessário; o usuário pode excluir a conta e os dados (princípios da LGPD) |
| RNF-09 | Qualidade | CI com lint, checagem de tipos e testes em todo PR; nenhum merge com CI vermelho |
| RNF-10 | Idioma | Interface em português do Brasil |
| RNF-11 | Atribuição | Exibir a atribuição exigida pela TMDB (logo e aviso nos termos de uso da API) |

## 7. Fora do escopo do MVP

Reprodução de vídeo, app mobile nativo, recursos sociais (seguir amigos, comentários), pagamentos ou planos pagos, séries de TV, painel administrativo e idiomas além do português.

## 8. Roadmap pós-MVP (v2)

| Funcionalidade | Valor para o usuário | Conceito principal |
|---|---|---|
| **Conversa para refinar** ("mais antigo", "sem terror") | Ajustar a busca dialogando | Streaming, histórico, gestão de contexto |
| **Sessão em grupo** | 2 a 3 pessoas descrevem o humor e a IA acha um meio-termo | Workflow com IA em etapas |
| **"Parecidos com os que eu amei"** | Recomendações por similaridade com o histórico | Embeddings, busca semântica, RAG |
| **Planeje minha maratona** | A IA monta uma sequência de filmes para um tema e tempo disponível | Agentes com várias ferramentas |
| **Avaliação das recomendações** | Garantir que a qualidade não piora com mudanças | Evals |

## 9. Riscos e premissas

| Risco ou premissa | Impacto | Mitigação |
|---|---|---|
| A IA "inventa" filmes ou estatísticas | Alto | Filmes vêm sempre da TMDB via ferramentas; estatísticas são calculadas no código, e a IA só as interpreta |
| Custo de LLM sai do controle | Médio | Modelo barato por padrão, limites por usuário, teto no provedor, registro de tokens por chamada |
| Abuso (bots, prompt injection) | Médio | Autenticação nas rotas de IA, limite de requisições, validação de entradas e saídas |
| Mudanças ou limites da API da TMDB | Médio | Camada de acesso isolada e cache |
| Dados de "onde assistir" incompletos para o Brasil | Baixo | Exibir "informação indisponível" em vez de esconder o filme |
| **Premissa:** TMDB gratuita para uso não comercial e com atribuição | — | Confirmar os termos na Fase 1 |
| **Premissa:** um provedor de LLM com créditos baixos (~US$ 5) é suficiente para o MVP | — | Medir os custos reais a partir da primeira funcionalidade de IA |

## 10. Questões em aberto (decididas na Fase 1, com ADRs)

1. Framework e arquitetura: aplicação full stack única ou frontend e API separados?
2. Banco de dados e ORM.
3. Autenticação: biblioteca, provedor ou implementação própria? Login com e-mail, Google ou GitHub?
4. Provedor e SDK de IA, e modelo padrão.
5. Estratégia de testes (unitários, integração, E2E) e ferramentas.
6. Hospedagem e deploy (app e banco).
7. Biblioteca de UI e design system (o design do MovieMood antigo serve de referência visual).
8. Limite de uso (RF-14): onde e como contar os pedidos.

## 11. Glossário

- **TMDB:** The Movie Database, a API de dados de filmes que o projeto usa.
- **LLM:** modelo de linguagem (ex.: Claude), acessado via API.
- **Structured output:** resposta da IA num formato de dados validado, em vez de texto livre.
- **Tool calling:** a IA pede para o sistema executar uma função (ex.: buscar filmes), e o sistema devolve o resultado.
- **ADR:** Architecture Decision Record, o registro curto de uma decisão técnica e do motivo dela.
