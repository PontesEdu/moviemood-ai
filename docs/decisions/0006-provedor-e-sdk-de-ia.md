# ADR-0006: Provedor, SDK e modelos de IA

- **Status:** Aceito
- **Data:** 2026-12-11
- **Requisitos relacionados:** RF-11 a RF-14, RNF-01, RNF-03, RNF-04, RNF-08
- **Depende de:** ADR-0002 (Next.js), ADR-0003 (Vercel, sem recursos exclusivos)

## Contexto

As funcionalidades de IA do MVP são:

- **RF-11 / RF-12 ("Descreva seu momento"):** entender um pedido em texto livre, transformá-lo em filtros estruturados, buscar filmes reais na TMDB (via ferramentas) e explicar cada escolha.
- **RF-13 (Perfil de cinéfilo):** interpretar estatísticas **calculadas pelo nosso código** a partir do histórico do usuário e gerar um resumo com sugestões.

São tarefas de **extração, classificação e uso de ferramentas**, sem raciocínio muito complexo. O orçamento é baixo (RNF-04: créditos de cerca de US$ 5 no MVP).

Esta decisão responde a três perguntas: **qual provedor**, **qual SDK** e **qual modelo para cada tarefa**.

### Conceito: tokens e custo

O LLM cobra por **tokens**, que são pedaços de texto (em português, uma palavra tem em média 1 a 2 tokens). Há dois preços: tokens de **entrada** (o que enviamos: instruções, pedido, resultados das ferramentas) e tokens de **saída** (o que o modelo gera, que costumam ser mais caros). Estimativa de um pedido do RF-11: cerca de **3.000 tokens de entrada e 500 de saída**.

## Critérios de decisão

1. Qualidade suficiente para extração e uso de ferramentas.
2. Custo por pedido.
3. Privacidade: dados dos usuários não podem ser usados para treinar modelos (RNF-08).
4. Portabilidade: poder trocar de provedor sem reescrever o app.
5. Integração com Next.js e React (streaming, structured output, ferramentas).

## Parte 1: SDK (como o código fala com a IA)

| Opção | Prós | Contras |
|---|---|---|
| **Vercel AI SDK** (`ai` + um pacote por provedor) | **Uma única API para vários provedores**: trocar de modelo é mudar uma linha; structured output com Zod, ferramentas e streaming prontos; hooks para React (`useChat`); open source e roda em qualquer hospedagem (não é recurso exclusivo da Vercel) | Uma camada de abstração a mais; recursos muito específicos de um provedor exigem opções próprias do provedor (`providerOptions`) |
| **SDK oficial do provedor** (ex.: `@anthropic-ai/sdk`) | Acesso completo e imediato a todos os recursos do provedor | Amarra o código a um provedor; streaming para a interface e loop de ferramentas ficam por nossa conta |
| **LangChain.js** | Muitas integrações e componentes para orquestração | Pesado demais para chamadas simples; abstrações que escondem o que acontece, o que é ruim para aprender. Faz sentido avaliar o **LangGraph** mais tarde, para agentes (v2) |

**Recomendação: Vercel AI SDK.** Ele ensina os conceitos que valem para qualquer provedor (o conhecimento é transferível) e cumpre o critério de portabilidade.

**Observação:** a Vercel também oferece um **AI Gateway** (uma chave para vários provedores). Ele **não** será usado, porque é um recurso exclusivo da Vercel e o ADR-0003 proíbe esse tipo de dependência. O SDK, por outro lado, é uma biblioteca aberta e é permitido.

## Parte 2: provedor

| Opção | Prós | Contras |
|---|---|---|
| **Anthropic (Claude)** | Muito bom em seguir instruções e usar ferramentas; modelo barato e rápido disponível (Haiku); pela API, os dados **não são usados para treinar modelos** por padrão; limite de gasto configurável no Console | Exige créditos pré-pagos (mínimo de cerca de US$ 5) |
| **OpenAI (GPT)** | Ecossistema enorme; modelos baratos disponíveis | Mesma necessidade de créditos; não traz vantagem clara para este caso |
| **Google (Gemini)** | Tem **nível gratuito** | No nível gratuito, os termos permitem usar os dados para melhorar os produtos deles, o que conflita com o RNF-08 (confirmar os termos atuais); limites de uso apertados |

**Recomendação: Anthropic (Claude).** Como o SDK é multi-provedor, essa escolha pode ser revista com baixo custo. Trocar de provedor vira um experimento, não uma reescrita.

## Parte 3: modelos e custo estimado

Preços da Anthropic por milhão de tokens (consultados em 2026-12; confirmar antes de usar):

| Modelo | Entrada | Saída | Custo estimado por pedido do RF-11* | 1.000 pedidos |
|---|---|---|---|---|
| **Claude Haiku 5.5** | US$ 0,10 | US$ 0,50 | **~US$ 0,0006** | **~US$ 0,55** |
| Claude Sonnet 5.5 | US$ 2,00 | US$ 10,00 | ~US$ 0,011 | ~US$ 11 |
| Claude Opus 5.5 | US$ 4,00 | US$ 20,00 | ~US$ 0,022 | ~US$ 22 |

\* 3.000 tokens de entrada + 500 de saída. O preço do Haiku 5.5 vale para pedidos de até 100 mil tokens de entrada, o que cobre de sobra o nosso caso.

**Recomendação: Claude Haiku 5.5 como modelo padrão** para o RF-11 e o RF-13. São tarefas de extração e uso de ferramentas, onde um modelo pequeno costuma bastar, e ele custa cerca de **20 vezes menos** que o Sonnet. Se a qualidade não for suficiente (medida com casos de teste, não com impressão), a troca de modelo é uma linha de configuração.

## Regras de implementação que esta decisão cria

1. **Registro central de modelos:** um único arquivo define qual modelo cada funcionalidade usa (ex.: `moodSearch: haiku`, `tasteProfile: haiku`). Nada de nome de modelo espalhado pelo código.
2. **Chamadas de IA só no servidor**, em código marcado como exclusivo do servidor (RNF-01).
3. **Toda chamada registra os tokens usados** (entrada e saída) para acompanhar o custo real.
4. **Limites:** `maxOutputTokens` em toda chamada, um número máximo de etapas com ferramentas, e um limite de pedidos por usuário (RF-14).
5. **Entrada do usuário é dado, não instrução** (RNF-03): ela vai separada das instruções do sistema, e a IA só tem acesso às ferramentas de leitura da TMDB.
6. **Chaves separadas por ambiente** (desenvolvimento e produção), cada uma revogável de forma independente, e **limite de gasto mensal** configurado no Console da Anthropic.

## Recomendação final

**Vercel AI SDK com o provedor Anthropic, usando Claude Haiku 5.5 como modelo padrão**, definido num registro central de modelos.

## Decisão

**Vercel AI SDK** com o provedor **Anthropic**, usando **Claude Haiku 5.5** como modelo padrão, definido num registro central de modelos. O AI Gateway da Vercel não será usado (ADR-0003).

## Consequências

- **Positivas:** custo muito baixo (os créditos iniciais cobrem milhares de pedidos); troca de modelo ou provedor sem reescrever o app; conceitos transferíveis.
- **Negativas e riscos aceitos:** um modelo pequeno pode errar mais em pedidos ambíguos (mitigado pelo RF-12: o usuário vê e corrige os filtros entendidos); é preciso comprar créditos antes da primeira funcionalidade de IA.
- **O que faria esta decisão ser revista:** qualidade insuficiente medida em testes (subir de modelo); custo acima do previsto; necessidade de recursos que o SDK não cobre.
