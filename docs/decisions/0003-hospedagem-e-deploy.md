# ADR-0003: Hospedagem e deploy

- **Status:** Aceito
- **Data:** 2026-12-10
- **Requisitos relacionados:** RNF-01, RNF-04, RNF-05, RNF-09
- **Depende de:** ADR-0002 (Next.js full stack)

## Contexto

O ADR-0002 definiu uma aplicação Next.js full stack. Agora é preciso decidir **onde ela roda** e **como o código chega lá**. Restrições:

- **Custo zero no MVP** (RNF-04).
- Uma pessoa mantendo tudo: quanto menos infraestrutura para administrar, melhor.
- Rotas de IA podem levar alguns segundos e usar streaming (RF-11).
- Deploy automatizado a partir do GitHub, com o CI verde como pré-requisito (RNF-09).
- Interesse de aprendizado em cloud e AWS (certificação Cloud Practitioner em andamento).

### Conceito: serverless × servidor tradicional

- **Servidor tradicional (VPS, container sempre ligado):** uma máquina roda o app 24 horas por dia. Você controla tudo, mas também cuida de tudo: atualizações, escala, quedas. E paga mesmo quando ninguém acessa.
- **Serverless (funções sob demanda):** a plataforma executa o código só quando chega uma requisição, escala sozinha e cobra por uso. Em troca, cada execução tem limite de tempo, e conexões com o banco exigem cuidado, porque muitas funções abrem muitas conexões. Isso vai pesar na escolha do banco (ADR-0004).

## Critérios de decisão

1. Custo no MVP.
2. Esforço de operação para uma pessoa.
3. Suporte completo aos recursos do Next.js (Server Components, streaming, cache).
4. Experiência de desenvolvimento (deploy por PR, previews, logs).
5. Portabilidade: conseguir sair dali sem reescrever o app.

## Opções consideradas

### Opção A: Vercel (plano Hobby)

- **Prós:**
  - Feita pela mesma empresa do Next.js: todos os recursos funcionam sem configuração.
  - **Deploy de preview por PR:** cada PR ganha uma URL própria para testar antes do merge. É uma prática comum em empresas.
  - Gratuita para projetos pessoais e não comerciais, que é o caso aqui.
  - Logs, variáveis de ambiente por ambiente (dev, preview, produção) e HTTPS prontos.
- **Contras:**
  - O plano Hobby é **só para uso não comercial**; se o projeto virar produto, precisa do plano pago.
  - Ensina pouco de infraestrutura: a plataforma esconde quase tudo.
  - Risco de dependência, caso o código use recursos exclusivos da Vercel.

### Opção B: AWS (Amplify Hosting, ou container no App Runner ou ECS)

- **Prós:**
  - Alinhado à certificação AWS; experiência de cloud muito valorizada em vagas.
  - Controle e flexibilidade maiores.
- **Contras:**
  - Mais configuração, o que desvia o foco do produto no MVP.
  - O nível gratuito é limitado e é fácil gerar custo por engano sem alertas de orçamento.
  - Recursos do Next.js podem exigir ajustes, dependendo do serviço.

### Opção C: container próprio (Docker em Railway, Render, Fly.io ou uma VPS)

- **Prós:**
  - Portabilidade total: o mesmo container roda em qualquer lugar.
  - Ensina Docker e operação de servidor.
- **Contras:**
  - Planos gratuitos costumam "dormir" e demoram a acordar no primeiro acesso, ou nem existem.
  - Mais coisas para administrar: atualizações, monitoramento, HTTPS.

## Recomendação

**Opção A (Vercel Hobby) para o MVP, com duas salvaguardas de portabilidade:**

1. **Não usar recursos exclusivos da Vercel** no código. Banco, cache e filas devem ser serviços que funcionam em qualquer lugar.
2. **Mais adiante (fase de produção), escrever um Dockerfile e fazer um deploy de estudo na AWS.** Assim o aprendizado de cloud acontece num momento em que o produto já existe, sem atrasar o MVP.

Fluxo de entrega proposto:

```
branch → PR → CI (lint, tipos, testes) + deploy de preview → revisão → merge na main → deploy de produção automático
```

## Decisão

**Opção A: Vercel (plano Hobby)** no MVP, com as duas salvaguardas de portabilidade da recomendação: nada de recursos exclusivos da Vercel no código, e um deploy de estudo com Docker na AWS na fase de produção. Motivo principal do dono do produto: integração nativa com o Next.js e operação muito mais simples que a AWS neste momento do aprendizado.

## Consequências

- **Positivas:** deploy contínuo desde o primeiro dia; preview por PR; custo zero.
- **Negativas e riscos aceitos:** limite de uso não comercial; menos aprendizado de infraestrutura no MVP (compensado pelo exercício com AWS depois).
- **Impacto nas próximas decisões:** como o app roda em funções serverless, o banco (ADR-0004) precisa lidar bem com muitas conexões curtas. Provedores de Postgres "serverless" ou com pool de conexões passam a ser preferíveis.
- **O que faria esta decisão ser revista:** uso comercial, custos acima do plano gratuito ou necessidade de processos longos em segundo plano.
