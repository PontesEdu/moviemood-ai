# Spec 003: Contas com Google e GitHub

- **Status:** Aprovada (em implementação)
- **Requisitos:** RF-07, RNF-01, RNF-02, RNF-06, RNF-07, RNF-08, RNF-10
- **ADRs relacionados:** 0002 (Next.js, módulos), 0004 (Postgres + Prisma), **0005 (Better Auth, sessões no banco, só OAuth com Google e GitHub)**, 0007 (testes)

## Objetivo

A pessoa entra com a conta do Google ou do GitHub, vê que está logada no cabeçalho, sai quando quiser e pode excluir a conta e os dados. Navegar sem conta continua igual. É a base da watchlist (spec 004) e do limite de uso da IA (spec 005).

## Escopo

**Dentro:**

- Página `/entrar` com "Entrar com Google" e "Entrar com GitHub".
- Cabeçalho com "Entrar" (sem sessão) ou a foto e o nome da pessoa, com link para a conta (com sessão).
- Página `/conta` (protegida): nome, e-mail, com qual provedor entrou, "Sair" e "Excluir conta".
- Usuários, contas e sessões no nosso Postgres (Better Auth + Prisma), com migração versionada.
- Variáveis novas no `env-schema.ts` e no `.env.example`.

**Fora (e onde fica):**

| Item | Onde |
|---|---|
| Watchlist e "já assisti" | Spec 004 |
| Limite de uso da IA por pessoa (RF-14) | Spec 005 |
| Login com e-mail e senha, link mágico | Fora do MVP (ADR-0005) |
| Ligar duas contas (Google e GitHub) manualmente | Fora do MVP; o comportamento com o mesmo e-mail é conferido no PR 1 |
| Configurar as credenciais de produção (Vercel) | Fase 4 (produção) |

## Experiência do usuário

| Rota | Tela | Conteúdo |
|---|---|---|
| `/entrar` | Entrar | Título, os dois botões, um texto curto sobre o que guardamos ("nome, e-mail e foto da conta que você escolher") |
| `/entrar?voltar=/filme/438631` | Entrar e voltar | Depois do login, a pessoa volta para a página de onde veio |
| Qualquer página | Cabeçalho | Sem sessão: "Entrar". Com sessão: foto e primeiro nome, com link para `/conta` |
| `/conta` | Minha conta | Nome, e-mail e provedor; "Sair"; "Excluir conta" com confirmação |

**Estados:**

| Estado | Comportamento |
|---|---|
| `/conta` sem sessão | Leva para `/entrar?voltar=/conta`; nenhum dado de usuário no HTML |
| Login cancelado ou com erro no provedor | Volta para `/entrar` com "Não foi possível entrar. Tente de novo." |
| Excluir com sessão de mais de 1 dia | "Por segurança, entre de novo para excluir a conta", com o botão de entrar (D4) |
| Excluir com sucesso | Volta para a home, sem sessão, com "Sua conta foi excluída." |
| Banco fora do ar | O cabeçalho mostra "Entrar" e o resto do site continua funcionando; `/conta` mostra erro com "Tentar de novo" |

## Critérios de aceite

**Entrar e sair**

- **CA-01:** `/entrar` mostra "Entrar com Google" e "Entrar com GitHub"; cada botão leva ao provedor e, depois de autorizar, a pessoa volta logada.
- **CA-02:** Depois do login, a pessoa volta para a página do `?voltar=`. Um `?voltar=` que não seja um caminho deste site (ex.: `https://outro.site`, `//outro.site`) é ignorado e leva à home (proteção contra *open redirect*).
- **CA-03:** O cabeçalho mostra "Entrar" sem sessão e a foto e o primeiro nome com sessão, em todas as páginas.
- **CA-04:** "Sair" apaga a sessão no banco (logout de verdade, ADR-0005) e volta para a home sem sessão.
- **CA-05:** Login cancelado ou com erro volta para `/entrar` com a mensagem do estado.

**Página protegida**

- **CA-06:** `/conta` sem sessão leva para `/entrar?voltar=/conta`, e o HTML enviado não contém nenhum dado de usuário (só a casca estática da página).
- **CA-07:** `/conta` mostra o nome, o e-mail e o provedor da pessoa da sessão, e de mais ninguém: a página não aceita ID de usuário vindo da URL (regra 3 do `CLAUDE.md`).

**Excluir conta (RNF-08)**

- **CA-08:** "Excluir conta" pede confirmação; confirmado, apaga do banco o usuário, as contas de provedor e todas as sessões dele, e volta para a home sem sessão.
- **CA-09:** Com a sessão criada há mais de 1 dia, a exclusão é recusada com a mensagem do estado e o botão de entrar de novo.

**Segurança**

- **CA-10:** O cookie de sessão é `httpOnly`, `SameSite=Lax` e `Secure` em produção; os tokens do Google e do GitHub ficam **criptografados** no banco (D7).
- **CA-11:** Nenhum segredo novo chega ao navegador: os arquivos do build e as requisições do navegador continuam sem token (o teste de segurança do E2E passa a procurar também o segredo da Better Auth).
- **CA-12:** Navegar sem conta continua igual: home, busca, descobrir e detalhes funcionam sem sessão.

**Gerais**

- **CA-13:** `/entrar` e `/conta` funcionam por teclado, com foco visível, e a partir de 360 px sem rolagem horizontal.

## Conferência dos critérios

Passo das retrospectivas: critério sobre comportamento em execução é conferido **rodando**.

| Critério | Conferido em | Resultado |
|---|---|---|
| CA-06 | **Rodando** (página temporária com `redirect` dentro de `Suspense`, build de produção) | Sem sessão: status 200 (o streaming já começou), mas o dado protegido **não** está no HTML; acesso direto, link interno e até sem JavaScript terminam na página de destino (o Next envia a instrução de redirecionamento no HTML). O título fixo vai na casca: **nada do usuário fora do trecho que confere a sessão** |
| CA-03 | **Rodando** (cabeçalho lendo os cookies dentro de `Suspense`) | Funciona; a home deixa de ser montada inteira no build (○) e passa a ◐: a casca continua pronta e só o "Entrar/nome" chega depois (D1) |
| CA-01, CA-04 | Docs da Better Auth (Next.js) | Handler em `app/api/auth/[...all]/route.ts`; sessão no servidor com `auth.api.getSession({ headers: await headers() })`; o `proxy` só serve de atalho e a doc diz que ele "não é seguro": cada página confere a sessão |
| CA-02 | Docs da Better Auth (segurança) | URLs de retorno são validadas contra as origens confiáveis; caminhos relativos precisam começar com uma `/` só; `//...` é recusado. Nós validamos também com Zod (regra 4) |
| CA-08, CA-09 | Docs da Better Auth (contas) | `user.deleteUser.enabled` (desligado por padrão); para quem entra só por OAuth, a exclusão exige sessão "recente" (`freshAge`, padrão 1 dia) ou verificação por e-mail |
| CA-10 | Docs da Better Auth (cookies, segurança, opções) | `httpOnly` ligado; `SameSite=Lax`; `Secure` em produção. Tokens **não** são criptografados por padrão: `account.encryptOAuthTokens: true` |
| Versões | `pnpm view` e docs | Better Auth 1.7.30; funciona com o Prisma 7 (o nosso), ainda não com o Prisma 8 |

**Conferido rodando no PR 1** (a documentação não dizia; todos batem com a spec, com uma ressalva no item 1):

| # | Pergunta | Resultado (como foi conferido) |
|---|---|---|
| 1 | `signIn.social` aceita `callbackURL` e `errorCallbackURL`? | **Sim** (teste de integração e requisição HTTP real). Retorno para outro site (`https://...`, `//...`) é recusado com 403 `INVALID_CALLBACK_URL`. **Ressalva:** a Better Auth **desliga** essa checagem quando `NODE_ENV=test`; a configuração declara `disableOriginCheck: false` (o padrão de produção) para os testes verificarem a proteção real, e a sabotagem controlada confirmou que o teste falha sem ela |
| 2 | Excluir apaga contas e sessões? | **Sim** (schema gerado com `onDelete: Cascade` e teste de integração: some tudo do usuário, nada de outro usuário) |
| 3 | Qual erro com sessão antiga? | `BAD_REQUEST` com código `SESSION_EXPIRED` (código-fonte e teste); a sessão continua valendo para navegar, só não para excluir |
| 4 | Mesmo e-mail no Google e no GitHub? | (Código-fonte.) As contas se ligam ao mesmo usuário só se o provedor confirmar o e-mail **e** o usuário existente também tiver o e-mail verificado; senão, o login é recusado (`account not linked`) e mostramos a mensagem genérica de erro. A conferir também no teste manual do PR 2 |
| 5 | Sessão de teste para o E2E? | Plugin oficial `testUtils` da Better Auth, numa instância só de testes (`test-auth.ts`): `login({ userId })` devolve o cookie assinado |
| Extra | CSRF | A origem só é conferida quando a requisição leva cookie (sem cookie não há sessão para outro site usar); com cookie, outro site recebe 403 `INVALID_ORIGIN` (teste e HTTP real) |

## Decisões técnicas

| # | Decisão | Opções | Recomendação |
|---|---|---|---|
| D1 | **Quem lê a sessão para o cabeçalho** | (a) servidor, dentro de `Suspense`; (b) navegador, com `useSession` | **(a).** Sem "piscar" de "Entrar" para o nome e sem chamada extra do navegador; o custo (home ◐ em vez de ○) foi medido e é pequeno |
| D2 | **Onde fica o login** | (a) página `/entrar`; (b) janela sobre a página atual | **(a).** Simples, com endereço próprio para onde mandar quem acessa `/conta` sem sessão |
| D3 | **Para onde volta depois do login** | (a) página de origem (`?voltar=`, validado); (b) sempre a home | **(a).** Quem clica em "Entrar" vendo um filme quer voltar para o filme |
| D4 | **Excluir conta nesta spec** | (a) sim, com sessão recente; (b) depois | **(a).** O PRD pede (RNF-08); e a sessão recente evita que alguém com o computador aberto de outra pessoa apague a conta dela |
| D5 | **`proxy` (antigo middleware)** | (a) não usar; (b) usar como atalho | **(a).** Só há uma página protegida, e ela confere a sessão; o `proxy` não protege nada sozinho |
| D6 | **Foto no cabeçalho** | (a) foto do provedor; (b) só a inicial do nome | **(a).** É o que a pessoa espera ver; a imagem vem do Google/GitHub, que a pessoa já escolheu usar |
| D7 | **Tokens do Google e do GitHub** | (a) criptografados (`encryptOAuthTokens`); (b) como a biblioteca guarda por padrão | **(a).** Não usamos esses tokens para nada; se o banco vazar, eles não podem ser usados |
| D8 | **Variáveis novas no CI** | (a) valores de teste no `ci.yml` (não são segredos); (b) segredos de verdade no cofre | **(a).** O E2E não faz login no Google; o CI só precisa que as variáveis existam e sejam válidas |

## Desenho técnico

```
prisma/schema.prisma            → + User, Session, Account, Verification (gerados pela CLI da Better Auth) + migração
src/lib/env-schema.ts           → + BETTER_AUTH_SECRET, BETTER_AUTH_URL, GOOGLE_CLIENT_ID/SECRET, GITHUB_CLIENT_ID/SECRET
src/modules/auth/
  data/auth.ts                  → instância da Better Auth (server-only): Prisma, provedores, deleteUser, encryptOAuthTokens
  data/auth-client.ts           → cliente para os botões (entrar, sair, excluir)
  services/session.ts           → getSession() e requireSession(voltar): o único jeito de ler a sessão no app
  schemas/                      → ?voltar= validado (só caminhos deste site)
  components/                   → botões de entrar, menu do cabeçalho, ações da conta
src/app/api/auth/[...all]/route.ts → handler da Better Auth
src/app/entrar/page.tsx, src/app/conta/page.tsx
```

Regra: **toda leitura da sessão passa por `services/session.ts`**. Quem precisa de usuário logado chama `requireSession()`, que leva para `/entrar` quando não há sessão; o ID do usuário sai só daí.

## Plano de testes

| O quê | Tipo | Exemplos |
|---|---|---|
| `?voltar=` | Unidade (antes do código) | Caminhos válidos; `https://...`, `//...`, `\\...`, vazio e lista viram a home (CA-02) |
| Sessão e autorização | Integração com Postgres real (antes do código) | `requireSession` sem sessão leva para `/entrar`; com sessão devolve o usuário dela; excluir apaga usuário, contas e sessões e não toca nos de outro usuário (CA-07, CA-08) |
| Componentes | Testing Library | Cabeçalho com e sem sessão; confirmação de exclusão; mensagens dos estados |
| Fluxos | Playwright | `/conta` sem sessão leva a `/entrar` sem dado no HTML (CA-06); com uma sessão criada no banco de teste: cabeçalho, `/conta`, sair e excluir (CA-03, CA-04, CA-07, CA-08); navegação sem conta (CA-12); varredura do segredo novo (CA-11) |
| Login de verdade no Google e no GitHub | Manual, pelo dono do produto | O E2E não pode automatizar o login dos provedores (CA-01, CA-05) |

## Riscos

| Risco | Mitigação |
|---|---|
| Vazamento de sessão ou de dados entre usuários | Sessão só por `services/session.ts`; testes de autorização escritos antes; `/security-review` em todo PR da spec |
| Credenciais OAuth no lugar errado | Só no `.env.local` (dono do produto) e, em produção, no cofre da hospedagem; nunca no Git (push protection) |
| A biblioteca mudar de comportamento numa atualização | Versão fixada; os E2E cobrem os fluxos |
| Tokens dos provedores no banco | Criptografados (D7) |
| Página nova esquecer de conferir a sessão | `requireSession` é o caminho padrão; o revisor e o `/security-review` olham isso em todo PR |

## O que o dono do produto precisa fazer (antes do PR 2)

1. Criar um app OAuth no Google Cloud Console e um OAuth App no GitHub, com o endereço de retorno `http://localhost:3000/api/auth/callback/google` e `.../github`. Passo a passo: [docs/guias/contas-google-github.md](../guias/contas-google-github.md).
2. Colocar os IDs e segredos no `.env.local` (nunca no Git e nunca no chat).
3. Gerar o `BETTER_AUTH_SECRET` (comando no mesmo guia).

## Entrega em PRs

Todo PR desta spec passa pelo `revisor` e pelo `/security-review`.

1. Better Auth no servidor: conferências pendentes, schema e migração, variáveis, handler, `services/session.ts`, testes de autorização. Sem tela. ✅ PR #30
2. `/entrar`, cabeçalho e "Sair", com E2E.
3. `/conta` e "Excluir conta", com E2E.
