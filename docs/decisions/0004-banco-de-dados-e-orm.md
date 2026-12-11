# ADR-0004: Banco de dados e ORM

- **Status:** Aceito
- **Data:** 2026-12-10
- **Requisitos relacionados:** RF-07 a RF-10, RF-13, RF-14, RNF-02, RNF-04, RNF-08
- **Depende de:** ADR-0003 (Vercel, ambiente serverless)

## Contexto

O MovieMood AI precisa guardar:

- **Usuários e sessões** (RF-07).
- **Watchlist**, **filmes assistidos com nota e data** e **serviços de streaming do usuário** (RF-08 a RF-10).
- **Contagem de uso da IA** por usuário e por dia (RF-14).

Os **dados dos filmes não são guardados**: eles vêm da TMDB. No banco fica só o **ID do filme na TMDB** (e talvez título e pôster, para exibir listas sem chamar a API a cada vez).

O ADR-0003 escolheu um ambiente **serverless**: muitas instâncias curtas da aplicação, cada uma podendo abrir conexões. O banco precisa lidar com isso, seja com um *pooler* de conexões, seja com um driver próprio para serverless.

Esta decisão responde a três perguntas: **que tipo de banco**, **qual provedor** e **como o código acessa o banco** (ORM).

## Critérios de decisão

1. Adequação aos dados: relações entre usuários, filmes, notas e listas, com integridade garantida.
2. Funcionar bem em serverless.
3. Plano gratuito suficiente para o MVP.
4. Facilidade de revisão: o dono do produto precisa conseguir revisar o modelo de dados sem ler cada linha.
5. Mercado e experiência prévia (o dono do produto já usou PostgreSQL e Prisma).

## Parte 1: tipo de banco

| Opção | Prós | Contras |
|---|---|---|
| **Relacional (PostgreSQL)** | Os dados são naturalmente relacionais (usuário → watchlist → filme); chaves estrangeiras e `UNIQUE` evitam dados inválidos (ex.: o mesmo filme duas vezes na lista); SQL é um conhecimento universal; o banco mais pedido no mercado | Exige migrações quando o esquema muda |
| **Documentos (MongoDB)** | Esquema flexível | Relações e integridade ficam por conta do código; nada aqui pede flexibilidade de esquema |
| **SQLite / Turso** | Muito simples e barato | Ecossistema menor em produção; menos valor de mercado do que Postgres |

**Recomendação: PostgreSQL.** É a escolha "chata", e isso é um elogio: a tecnologia é madura e resolve exatamente o problema que temos.

## Parte 2: provedor de Postgres

| Opção | Prós | Contras |
|---|---|---|
| **Neon** | Postgres serverless com pooler e driver para serverless; **branches de banco**: cada PR pode ter uma cópia do banco, combinando com os previews da Vercel; plano gratuito; integração com a Vercel | O banco "hiberna" sem uso, e a primeira consulta depois disso é um pouco mais lenta |
| **Supabase** | Postgres + autenticação + armazenamento + painel visual; plano gratuito generoso | Projetos gratuitos são pausados após dias sem uso; incentiva usar os recursos dele (auth, APIs) acoplados ao provedor |
| **AWS RDS** | Alinhado à AWS | O nível gratuito expira; não é pensado para serverless (precisa de um pooler à parte); mais operação |

**Recomendação: Neon.** É Postgres puro, ou seja, portável. O pooler já resolve o problema de conexões. E o branch por PR permite que cada preview tenha o seu próprio banco, uma prática avançada de mercado que sai de graça aqui.

## Parte 3: como o código acessa o banco

| Opção | Como funciona | Prós | Contras |
|---|---|---|---|
| **Prisma** | Modelo declarado num arquivo `schema.prisma`; cliente tipado gerado a partir dele | Schema muito legível (ótimo para revisar o modelo de dados); migrações maduras; você já conhece; muito presente em vagas | Camada mais "mágica" e distante do SQL; historicamente mais pesado em serverless (versões recentes reduziram isso, mas precisa ser verificado na implementação) |
| **Drizzle** | Schema escrito em TypeScript; consultas parecidas com SQL | Leve e rápido em serverless; mais próximo do SQL (ensina SQL); crescendo bastante | O schema é menos legível para quem revisa; novo para você |
| **SQL puro / Kysely** | Você escreve as consultas | Controle total; aprende SQL de verdade | Mais código; tipagem e migrações ficam por sua conta |

**Recomendação: Prisma.** Pelo critério 4: no seu papel de tech lead, o `schema.prisma` é **o artefato mais importante para revisar**, e ele é praticamente legível como texto. Exemplo:

```prisma
model WatchedMovie {
  id        String   @id @default(cuid())
  userId    String
  tmdbId    Int
  rating    Int      // 1 a 5
  watchedAt DateTime
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, tmdbId]) // o mesmo filme não entra duas vezes para o mesmo usuário
}
```

Mesmo sem saber Prisma a fundo, dá para revisar isso: "a nota é de 1 a 5? Quando o usuário é apagado, os dados dele vão junto (LGPD, RNF-08)? Há proteção contra duplicados?".

O Drizzle é uma alternativa excelente. Se você quiser aprender algo novo e ficar mais perto do SQL, ele também é uma escolha válida.

## Parte 4: banco no desenvolvimento local

| Opção | Prós | Contras |
|---|---|---|
| **Postgres no Docker (docker compose)** | Funciona offline; grátis; você pode apagar e recriar à vontade; pratica Docker | Precisa do Docker Desktop instalado e rodando |
| **Branch de desenvolvimento no Neon** | Zero instalação; ambiente idêntico ao de produção | Depende de internet; consome a cota gratuita |

**Recomendação: Docker local.** Desenvolvimento descartável e isolado é uma prática padrão. Além disso, você pratica Docker, que estava na sua lista de interesses.

## Recomendação final

**PostgreSQL no Neon (previews e produção), Postgres em Docker no desenvolvimento local, e Prisma como ORM.**

## Decisão

**PostgreSQL**, hospedado no **Neon** (previews e produção), **Postgres em Docker** no desenvolvimento local e **Prisma** como ORM.

## Consequências

- **Positivas:** integridade dos dados garantida pelo banco; schema fácil de revisar; banco por PR nos previews; tudo dentro do plano gratuito.
- **Negativas e riscos aceitos:** a primeira consulta depois de o Neon hibernar é mais lenta; é preciso confirmar na implementação a configuração atual recomendada para Prisma em serverless (driver adapter e pooler).
- **Regras que passam a valer:** toda mudança de schema é feita por **migração versionada** (nunca alterando o banco à mão); toda consulta a dados de usuário filtra pelo **usuário autenticado** (RNF-02).
- **O que faria esta decisão ser revista:** limites do plano gratuito do Neon ou problemas de desempenho do Prisma em serverless.
