# Configurar o login com Google e GitHub (desenvolvimento local)

Desde a spec 003, o app precisa de 6 variáveis novas no arquivo de variáveis local (o mesmo onde já está o token da TMDB, que não vai para o Git). Sem elas, `pnpm dev` e `pnpm build` param com a mensagem "Variáveis de ambiente ausentes ou inválidas" e a lista dos nomes que faltam.

**Regras:** os valores ficam só no seu arquivo local. Nunca no Git (o GitHub recusa o push), nunca no chat com o Claude, nunca num print.

## 1. Segredo e endereço da Better Auth

No terminal, na pasta do projeto, gere um segredo aleatório:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Copie o resultado para o arquivo local de variáveis:

```
BETTER_AUTH_SECRET=<o valor gerado>
BETTER_AUTH_URL=http://localhost:3000
```

O segredo assina os cookies de sessão e criptografa os tokens dos provedores. Se ele mudar, todas as sessões abertas deixam de valer (todo mundo precisa entrar de novo).

## 2. Google

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/) e crie um projeto (ex.: "MovieMood AI dev").
2. Em **APIs e serviços → Tela de consentimento OAuth**, configure como **Externo**, com o nome do app e o seu e-mail. Enquanto estiver em "teste", adicione o seu próprio e-mail em **Usuários de teste**.
3. Em **APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth**:
   - Tipo: **Aplicativo da Web**.
   - **Origens JavaScript autorizadas:** `http://localhost:3000`
   - **URIs de redirecionamento autorizados:** `http://localhost:3000/api/auth/callback/google`
4. Copie o ID e a chave secreta do cliente:

```
GOOGLE_CLIENT_ID=<ID do cliente>
GOOGLE_CLIENT_SECRET=<chave secreta do cliente>
```

## 3. GitHub

1. Acesse **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App** ([link direto](https://github.com/settings/developers)).
2. Preencha:
   - **Application name:** MovieMood AI (dev)
   - **Homepage URL:** `http://localhost:3000`
   - **Authorization callback URL:** `http://localhost:3000/api/auth/callback/github`
3. Depois de criar, copie o **Client ID** e gere um **Client secret**:

```
GITHUB_CLIENT_ID=<Client ID>
GITHUB_CLIENT_SECRET=<Client secret>
```

## 4. Conferir

1. Reinicie o `pnpm dev` (as variáveis são lidas na partida).
2. Se faltar alguma, a mensagem de erro diz o nome dela (nunca o valor).
3. O login aparece na tela a partir do PR 2 da spec 003.

## Enquanto os apps não existem

Para o app voltar a rodar antes de criar os apps no Google e no GitHub, coloque um texto qualquer nos quatro `*_CLIENT_*` (ex.: `pendente`). O site funciona normalmente; só o login falha até os valores reais entrarem.

## Produção

As credenciais de produção (com o endereço do site publicado) são criadas na fase 4, junto com o deploy, e ficam no cofre da hospedagem, não em arquivo.
