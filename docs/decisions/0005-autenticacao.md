# ADR-0005: Autenticação

- **Status:** Aceito
- **Data:** 2026-12-11
- **Requisitos relacionados:** RF-07, RF-14, RNF-02, RNF-04, RNF-08
- **Depende de:** ADR-0002 (Next.js), ADR-0004 (Postgres + Prisma)

## Contexto

O usuário precisa de uma conta para salvar a watchlist e o histórico (RF-07) e para usar a IA com limite de uso por pessoa (RF-14). Navegar sem conta continua possível.

Autenticação é a parte **mais sensível** do projeto. Um erro aqui expõe os dados de todos os usuários. Por isso o critério de segurança pesa mais do que nos ADRs anteriores.

### Conceitos

- **Autenticação (authn):** *quem é você?* Login, sessão, logout.
- **Autorização (authz):** *o que você pode fazer?* Ex.: só o dono vê e edita a própria watchlist. Isso **não é resolvido pela biblioteca de autenticação**: é regra do nosso código, aplicada em toda consulta (RNF-02 e a regra do ADR-0004).
- **Sessão no banco × JWT:**
  - **Sessão no banco:** o cookie guarda só um ID aleatório, e os dados da sessão ficam no banco. Para deslogar alguém (ou todos os dispositivos), basta apagar a linha. Custa uma consulta ao banco por requisição, o que normalmente é amenizado com cache.
  - **JWT:** o token carrega os dados assinados e o servidor não precisa consultar o banco. Mas **um JWT emitido não pode ser revogado antes de expirar**, e por isso surgem esquemas como os tokens de acesso curtos com refresh token (que você implementou no `form-authenticate-fullstack`).
  - Para uma aplicação web com banco próprio, **sessão no banco** é mais simples e mais segura.
- **OAuth (ex.: "Entrar com Google"):** o provedor confirma a identidade e o nosso app **não guarda senha nenhuma**. Menos superfície de ataque, e nada de fluxos de "esqueci minha senha".

## Critérios de decisão

1. Segurança: implementação revisada pela comunidade, cookies seguros, proteção contra CSRF, nenhuma senha em texto puro.
2. Dados dos usuários no nosso banco (portabilidade e LGPD).
3. Custo zero no MVP.
4. Integração com Next.js e Prisma.
5. Valor de aprendizado e de mercado.

## Parte 1: como implementar

### Opção A: Better Auth (biblioteca, dados no nosso banco)

- **Prós:**
  - Biblioteca TypeScript que roda dentro do nosso app; usuários e sessões ficam **no nosso Postgres**, via adaptador do Prisma.
  - Sessões no banco, cookies seguros, OAuth, e-mail e senha, e plugins (2FA, limite de requisições) prontos.
  - Gratuita e open source; bastante adotada em projetos Next.js novos.
  - O projeto Auth.js (NextAuth) passou a ser mantido pela equipe do Better Auth, que hoje é a recomendação para projetos novos nesse ecossistema (confirmar o estado atual na implementação).
- **Contras:**
  - Somos responsáveis por configurar e manter (atualizações de segurança da biblioteca).
  - Tela de login construída por nós.

### Opção B: Clerk (serviço gerenciado)

- **Prós:**
  - Mais rápido de integrar: componentes de login prontos, painel de usuários, 2FA.
  - A segurança da infraestrutura de autenticação fica com o fornecedor.
- **Contras:**
  - **Os usuários ficam no sistema deles**, não no nosso banco: é preciso sincronizar com as nossas tabelas (por webhooks), e sair dele depois é trabalhoso.
  - O plano gratuito tem limites; o custo cresce com o número de usuários.
  - Ensina menos como a autenticação funciona.

### Opção C: implementação própria

- **Prós:** máximo aprendizado sobre o funcionamento interno.
- **Contras:** **"não implemente sua própria autenticação"** é um dos conselhos de segurança mais repetidos da área. Detalhes como comparação de hash em tempo constante, rotação de sessão, CSRF e enumeração de usuários são fáceis de errar, e o erro não aparece até alguém explorá-lo. Num projeto que vai ao ar, isso não se justifica. (Você já fez esse exercício de aprendizado no `form-authenticate-fullstack`.)

**Recomendação da parte 1: Better Auth.** Ela equilibra segurança (código revisado pela comunidade), controle (dados no nosso banco) e aprendizado (você enxerga as tabelas, as sessões e os cookies).

## Parte 2: métodos de login no MVP

| Opção | Prós | Contras |
|---|---|---|
| **Só OAuth (Google + GitHub)** | Nenhuma senha guardada; sem "esqueci a senha"; sem verificação de e-mail; o mais rápido para o usuário | Quem não tem ou não quer usar essas contas fica de fora |
| **OAuth + e-mail e senha** | Atende todo mundo | Exige um serviço de envio de e-mail (verificação e recuperação de senha), mais telas e mais riscos (vazamento de senha, força bruta) |
| **Link mágico por e-mail** | Sem senha | Também exige serviço de e-mail; o login depende da caixa de entrada |

**Recomendação da parte 2: só OAuth com Google + GitHub no MVP.** O Google atende a persona principal (todo mundo tem conta Google). O GitHub atende quem avalia o portfólio, que geralmente são devs. E-mail e senha podem entrar depois do MVP, com um ADR próprio, se houver necessidade real.

## Recomendação final

**Better Auth com sessões no banco (Postgres via Prisma), login por OAuth com Google e GitHub.**

## Decisão

**Better Auth** com **sessões no banco** (Postgres via Prisma) e login por **OAuth com Google e GitHub** no MVP.

## Consequências

- **Positivas:** nenhuma senha armazenada; usuários e sessões no nosso banco (exclusão de conta simples, RNF-08); logout de verdade (a sessão é apagada no banco).
- **Negativas e riscos aceitos:** é preciso criar e guardar as credenciais OAuth (Google e GitHub) como segredos; manter a biblioteca atualizada.
- **Regras que passam a valer:**
  - Toda rota, ação ou página que mexe com dados de usuário **verifica a sessão no servidor**. Esconder um botão na interface não é segurança.
  - Toda consulta a dados de usuário **filtra pelo ID do usuário da sessão**, nunca por um ID vindo do navegador.
  - Rotas de IA exigem sessão (base para o RF-14).
- **O que faria esta decisão ser revista:** demanda por login com e-mail e senha, ou necessidade de recursos corporativos (SSO, organizações).
