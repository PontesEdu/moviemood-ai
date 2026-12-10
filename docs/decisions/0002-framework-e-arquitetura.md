# ADR-0002: Framework e estilo de arquitetura

- **Status:** Aceito
- **Data:** 2026-12-10
- **Requisitos relacionados:** RNF-01, RNF-02, RNF-04, RNF-05, RF-07 a RF-14

## Contexto

O MovieMood antigo era uma SPA (React + Vite) que chamava a TMDB direto do navegador, com o token exposto no JavaScript entregue ao usuário. O MovieMood AI muda isso. Ele precisa de:

- **Servidor obrigatório:** chaves da TMDB e do LLM nunca podem chegar ao navegador (RNF-01).
- **Contas e dados persistidos:** autenticação, watchlist e histórico (RF-07 a RF-09).
- **Rotas de IA protegidas e limitadas** (RF-11 a RF-14).
- **Páginas de descoberta rápidas no celular** (RNF-05).
- **Custo zero de hospedagem no MVP** (RNF-04).
- Desenvolvimento por **uma pessoa**, em contexto de aprendizado, e com valor de mercado.

Esta decisão responde a duas perguntas: **qual framework** e **como organizar o código**.

## Critérios de decisão

1. Segurança: facilidade de manter segredos e lógica no servidor.
2. Simplicidade operacional para uma pessoa (deploys, infraestrutura).
3. Performance das páginas de descoberta.
4. Integração com o ecossistema de IA (SDKs, streaming).
5. Relevância no mercado de trabalho e base do dono do produto (React, Next.js, Node, NestJS).

## Opções consideradas

### Opção A: Next.js full stack (App Router), monolito

Uma única aplicação: as páginas e o backend (Server Components, Route Handlers e Server Actions) no mesmo projeto e no mesmo deploy.

- **Prós:**
  - Segredos ficam no servidor por padrão; não existe uma API pública separada para proteger.
  - Um repositório, um deploy, um pipeline de CI.
  - Server Components buscam dados da TMDB no servidor, com cache: páginas carregam rápido e o token não vaza.
  - Streaming de respostas de IA bem suportado (o Vercel AI SDK é feito pela mesma empresa).
  - Muito pedido em vagas de React/full stack; o dono do produto já teve contato.
- **Contras:**
  - Modelo mental mais complexo: componentes de servidor e de cliente, regras de cache, onde cada código roda. É a maior curva de aprendizado.
  - Frontend e backend acoplados; se um dia surgir um app mobile, a API precisa ser exposta de forma explícita.
  - Tende a puxar para a hospedagem da Vercel (que tem plano gratuito, mas é um ponto de dependência).

### Opção B: SPA (React + Vite) + API separada (NestJS ou Fastify)

Dois projetos: o frontend estático e uma API Node com o backend.

- **Prós:**
  - Separação clara de responsabilidades; a API já fica pronta para outros clientes (mobile).
  - Reaproveita a experiência do dono do produto com Vite e NestJS.
  - Cada lado é mais simples de entender isoladamente.
- **Contras:**
  - Dois deploys, duas configurações e CORS; autenticação entre domínios é uma fonte clássica de erros de segurança.
  - Hospedar uma API Node gratuitamente e sempre ligada é mais difícil (planos gratuitos "dormem" e demoram a acordar).
  - A SPA renderiza no navegador: o primeiro carregamento fica pior no celular (RNF-05).
  - Mais infraestrutura para manter por uma pessoa só, sem ganho concreto no MVP.

### Opção C: frameworks full stack alternativos (React Router em modo framework, TanStack Start)

Mesma ideia da opção A (full stack num projeto só), com outras ferramentas.

- **Prós:**
  - Modelos mais explícitos e, para algumas pessoas, mais simples que o do Next.js.
  - Menos acoplamento a uma empresa de hospedagem.
- **Contras:**
  - Menor presença em vagas e menos exemplos, tutoriais e integrações de IA prontas.
  - Mais decisões em aberto, o que é pior para quem está aprendendo a decidir.

## Estilo de arquitetura (vale para qualquer opção)

**Monolito modular organizado por funcionalidade**, com camadas simples:

```
módulos:  movies (descoberta) · library (watchlist e histórico) · auth · ai
camadas:  interface (páginas e componentes)
            → ações e rotas (entrada do servidor: valida e autoriza)
              → serviços (regras de negócio)
                → acesso a dados (banco, TMDB, LLM)
```

- **Por que monolito:** começar com um monolito e separar só quando houver um motivo concreto é um conselho clássico de arquitetura. Microsserviços resolvem problemas de equipes grandes, não de uma pessoa.
- **Por que por funcionalidade, e não por tipo de arquivo:** tudo da watchlist fica junto, então é mais fácil de entender, testar e mudar. Também é mais fácil dar contexto para a IA: "trabalhe no módulo `library`".
- **Por que não Clean Architecture ou DDD completos:** o domínio é simples. Use cases, repositórios com interfaces e entidades ricas adicionariam muitos arquivos sem resolver um problema real agora. As camadas acima já trazem o benefício principal: regra de negócio isolada e testável. Se o domínio crescer, isso pode ser revisto com um novo ADR.

## Recomendação

**Opção A: Next.js full stack, com monolito modular por funcionalidade.**

É a opção que atende melhor aos critérios 1 a 4 e também é forte no 5. O contra principal (o modelo de servidor e cliente) vira objetivo de aprendizado, e não um risco: é justamente um conceito que o mercado cobra.

## Decisão

**Opção A: Next.js full stack (App Router), organizado como monolito modular por funcionalidade** (`movies`, `library`, `auth`, `ai`), com as camadas descritas acima.

## Consequências

- **Positivas:** um projeto e um deploy; segredos protegidos por padrão; base direta para as funcionalidades de IA.
- **Negativas e riscos aceitos:** curva de aprendizado de Server e Client Components e do cache; acoplamento entre frontend e backend.
- **O que faria esta decisão ser revista:** necessidade de um app mobile ou de outros clientes consumindo a API; limites do plano gratuito de hospedagem.
