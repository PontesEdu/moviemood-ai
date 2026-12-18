# Aprendizados

Registro curto do que aprendi construindo o MovieMood AI: conceitos, decisões e erros. Organizado por tema.

## Processo e engenharia de software

- **PRD descreve o quê e por quê; ADR descreve como e por quê.** Se uma discussão técnica começa a mudar o que o produto faz, o PRD é atualizado primeiro.
- **ADR aceito não se edita.** Se a decisão mudar, escreve-se um novo ADR que substitui o antigo, e o raciocínio original fica preservado.
- **Decisões se encadeiam.** Vercel (serverless) → banco que lida com muitas conexões; "nada exclusivo da Vercel" → AI Gateway descartado; Server Components → CSS-in-JS descartado. Uma arquitetura coerente é aquela em que cada escolha se justifica pelas anteriores.
- **Profissional é justificar a complexidade.** Clean Architecture e DDD completos não entraram porque o domínio é simples. Não é errado usá-los; errado é usar sem motivo.
- **Monolito primeiro.** Separar em serviços só quando houver um problema concreto. Microsserviços resolvem problemas de equipes grandes.
- **A cerimônia cresce com o tamanho da mudança:** mudança pequena = issue + PR; média = spec curta + plano; grande ou arquitetural = PRD/ADR.
- **Spec-Driven Development:** a especificação é a fonte da verdade, e a IA implementa a partir dela. Ferramentas como o Spec Kit automatizam isso; primeiro aprendemos o conceito na mão.

## Trabalhando com IA

- **Plano Pro × API:** o Pro é para eu usar a IA como desenvolvedor; a API é para o meu software usar a IA. A assinatura não se conecta ao código.
- **Não preciso entender cada linha, preciso entender cada decisão.** Antes do merge: o que faz e onde, por que assim, como se sabe que funciona, o que pode dar errado.
- **A conversa é temporária, o repositório é permanente.** Contexto importante vai para arquivos (PRD, ADRs, `CLAUDE.md`), não só para o chat. Isso é context engineering.
- **Ler a documentação não basta para comportamento em execução:** nas duas primeiras specs, o que escapou da conferência (status 404 e "sem JavaScript") era comportamento do streaming, que só aparece rodando. A partir da spec 003, critérios assim são conferidos com um teste rápido antes de a spec ser aprovada.
- **Ferramenta de IA se mede pelo que ela achou:** na retrospectiva da spec 001, a revisão automática no GitHub rodou em 6 PRs sem achar nada, enquanto o revisor local e o uso do app acharam todos os bugs. Ela virou sob demanda; a skill e o MCP que nunca foram usados saíram. Juntar ferramentas "por garantia" custa cota, tempo e atenção.
- **`AGENTS.md` do Next.js:** o próprio framework avisa a IA que a versão instalada pode ser mais nova que o conhecimento dela, e manda ler a documentação que vem no `node_modules`.

## Arquitetura e infraestrutura

- **Formato externo × formato do domínio:** a TMDB fala `poster_path` e `vote_average`; o app fala `posterPath` e `rating`. A conversão acontece num lugar só (`services/to-movie.ts`), e o resto do app não depende do formato da TMDB.
- **Validar respostas externas:** a TMDB pode mudar um campo; o Zod transforma isso num erro controlado em vez de uma tela quebrada.
- **Cache com `"use cache"` + `cacheLife`:** `hours` renova a cada 1 hora, `days` a cada 1 dia. Menos chamadas à TMDB e páginas mais rápidas.
- **Repository × use case no módulo `movies`:** `data/tmdb.ts` busca e valida o dado *no formato da TMDB*; `services/movies.ts` converte para o formato do app e guarda o resultado em cache. A dependência vai sempre de `services` para `data`, nunca ao contrário.
- **`new Date()` e o cache do Next 16:** ler a hora fora de um `"use cache"` quebra o pré-render (a página seria guardada com a hora do build). A solução da documentação é guardar a data *junto* com o dado que depende dela, dentro do cache. Esse erro foi pego pelo revisor antes de virar bug.
- **Erro dentro de `"use cache"` perde a classe:** o Next reconstrói o erro do outro lado, então `instanceof MeuErro` não funciona. Para falhas esperadas, retorne um valor (ex.: `null` para filme inexistente); para falhas inesperadas, lance um `Error` comum e deixe o `error.tsx` mostrar a mensagem amigável.
- **O MovieMood AI precisa de servidor por três motivos:** esconder as chaves, proteger os dados de usuário (o navegador nunca acessa o banco direto) e controlar o uso da IA (limites no navegador são burláveis).
- **Serverless × conexões de banco:** cada instância da função abre suas próprias conexões; com muitos acessos simultâneos, estoura o limite do Postgres. Solução: pooler ou driver serverless (por isso o Neon).
- **Serverless também tem limite de tempo por execução.** O streaming ajuda nas rotas de IA, porque a resposta começa a chegar logo.
- **Fonte única da verdade:** modelo de IA num registro central, cores em design tokens. Mudar = editar um lugar só.

- **Build que busca dados:** com Cache Components, o Next monta a home *durante o build* já com os filmes, e ela é atualizada a cada hora. Por isso o build (local, no CI e na Vercel) precisa do token da TMDB, e um erro da TMDB no build derruba o build, mesmo com error boundary. Isso não foi previsto no plano: apareceu ao simular o build do CI antes de abrir o PR.
- **Error boundary por seção (`catchError`):** se a TMDB falhar numa seção, só ela mostra "Tentar de novo"; o resto da página continua. Junto com o `<Suspense>`, cada seção tem os próprios estados de carregando e de erro.
- **Imagens sem o otimizador da Vercel:** um *loader* do `next/image` escolhe um dos tamanhos que a TMDB já serve (w342, w780…) para a largura da tela.

- **Busca com o termo na URL:** a URL é a fonte da verdade (`/busca?q=duna`), então o link pode ser compartilhado e recarregado (CA-04). O formulário usa o `<Form>` do Next: um GET nativo, e a navegação não recarrega a página. *Corrigido na spec 002:* antes estava escrito que funcionava sem JavaScript; o formulário envia, mas os resultados não aparecem (veja "Streaming precisa de JavaScript").
- **Debounce:** esperar 300 ms depois da última tecla antes de buscar. Sem isso, "duna" fariam 4 buscas (d, du, dun, duna). Testado com relógio falso do Vitest (`vi.useFakeTimers`), sem esperar de verdade.
- **`push` × `replace`:** da home, a busca *adiciona* uma entrada no histórico (o "voltar" retorna à home); na própria página de busca, cada termo *substitui* a URL, para o "voltar" não passar letra por letra.
- **Parâmetro de URL é entrada externa:** qualquer um pode digitar `?q=a&q=b`. O Zod valida antes de usar, e um valor estranho vira "sem termo" em vez de erro.
- **Streaming precisa de JavaScript:** com Cache Components, o que depende da URL chega por streaming. O HTML traz os resultados escondidos (`<div hidden>`), e um script pequeno os encaixa na tela. Sem JavaScript, a página aparece sem os resultados. Uma afirmação errada ("a busca funciona sem JavaScript") ficou nos comentários desde a spec 001, porque ninguém tinha testado com o JavaScript desligado; o primeiro teste E2E que fez isso pegou na hora.
- **Imagem decorativa tem `alt` vazio:** no "Onde assistir", o logo fica ao lado do nome do serviço. Com `alt` igual ao nome, o leitor de tela leria "HBO Max HBO Max". Quando o texto já está ao lado, a imagem é decorativa e o `alt` fica vazio.
- **Sabotagem controlada com cuidado:** para desfazer a sabotagem, `git checkout` no arquivo volta à versão do último commit e apaga também as mudanças ainda não commitadas (aconteceu no PR 4 da spec 002 e foi refeito). Antes de sabotar, copie o arquivo e restaure a partir da cópia.
- **Filtros da URL viram parâmetros da API numa função pura:** `toTmdbDiscoverParams` recebe os filtros já validados e a data de hoje, e devolve os parâmetros da TMDB. Sem rede nem cache, cada regra (piso de 50 votos, década, "só filmes lançados") tem um teste simples, escrito antes do código.
- **Dado secundário não pode derrubar a página principal:** o "onde assistir" entrou na mesma chamada dos detalhes. Do Zod, só o Brasil é validado (os outros países são descartados), e um campo que só serve para ordenar tem um valor padrão em vez de reprovar a resposta.
- **O Next esconde a página anterior em vez de destruí-la** (Cache Components usa o `<Activity>` do React): por isso o "voltar" restaura tudo na hora, até a rolagem. O efeito colateral: o trailer continuou tocando depois de sair da página, porque `display: none` não para o som. A correção segue a documentação: a *limpeza* do efeito (que o React roda ao esconder) volta o componente para a capa e remove o player. Bug achado pelo dono do produto testando o app; o teste reproduz o problema escondendo o componente com o `<Activity>` real.
- **Fachada do trailer:** a página mostra só a imagem do vídeo e um botão; o player do YouTube (pesado e com rastreamento) só é baixado no clique, pelo `youtube-nocookie.com`.
- **"Não encontrado" com status 200:** com streaming, a resposta começa a ser enviada (status 200) antes de a TMDB dizer que o filme não existe. O Next então mostra a tela "Filme não encontrado" e adiciona `noindex`, para o Google não indexar. Um 404 de verdade exigiria consultar a TMDB antes de responder, deixando toda página de detalhes mais lenta. Decisão: aceitar o comportamento do Next (CA-08 ajustado).
- **Ler a documentação muda o plano:** a spec pedia 404, e foi a documentação do Next que mostrou o limite antes de o código ir para o PR.

## Banco de dados

- **Migração versionada na prática:** a CLI da Better Auth gerou as tabelas no `schema.prisma`; `pnpm db:migrate --name add_auth` criou a pasta `prisma/migrations/<data>_add_auth/` com o SQL. Essa pasta vai para o Git: qualquer banco (o de testes, o do CI, o de produção) chega ao mesmo formato aplicando as migrações em ordem.
- **O banco de testes recebe as migrações antes dos testes:** o `globalSetup` do Vitest roda `prisma migrate deploy` uma vez, e se recusa a migrar qualquer banco que não seja o `moviemood_test`. Os arquivos de teste com banco rodam um de cada vez (`fileParallelism: false`), para um não apagar os dados do outro.
- **`onDelete: Cascade`:** apagar o usuário apaga as sessões e as contas dele no próprio banco. É o que faz o "excluir conta" (LGPD) não deixar sobras.

- **`@@unique([userId, tmdbId])`** impede o mesmo filme duas vezes para o mesmo usuário. **`onDelete: Cascade`** apaga os registros do usuário quando ele é apagado. São coisas diferentes.
- **Race condition:** dois cliques rápidos podem passar juntos pela checagem "já existe?" do código. A restrição no banco é a última linha de defesa.
- **Não duplicar dados de outro sistema:** no banco fica só o ID da TMDB.

## Segurança

- **Autenticação × autorização:** a Better Auth responde "quem é você?" (sessão). "O que você pode ver?" é regra nossa: o ID do usuário sai só de `services/session.ts`, e os testes de autorização (escritos antes do código) provam que o cookie de uma pessoa nunca devolve outra.
- **Sessão no banco:** o cookie guarda só um identificador assinado; "Sair" apaga a linha da sessão, e o cookie antigo deixa de valer na hora (testado).
- **CSRF e open redirect:** a Better Auth recusa uma ação vinda de outro site que leva o cookie de sessão (CSRF) e recusa voltar para outro site depois do login (open redirect). Sem cookie, ela não confere a origem, porque não há sessão para outro site usar.
- **A biblioteca desliga proteções em ambiente de teste:** com `NODE_ENV=test`, a Better Auth não confere a origem. O teste de open redirect passava "errado" por isso; a configuração passou a declarar a proteção (`disableOriginCheck: false`, o padrão de produção), e uma sabotagem controlada confirmou que o teste falha sem ela. Lição: teste de segurança que nunca foi visto falhando não prova nada.

- **Autenticação ≠ autorização.** A biblioteca de login diz quem você é; o nosso código decide o que você pode fazer.
- **IDOR:** `DELETE /api/watchlist?userId=42` permite trocar o ID e apagar dados dos outros. O ID do usuário vem sempre da sessão. É a falha nº 1 do OWASP API Top 10.
- **Sessão no banco × JWT:** a sessão é revogada apagando a linha; o JWT não pode ser revogado antes de expirar (por isso existem os refresh tokens).
- **Dado que você não guarda não vaza:** login só por OAuth = nenhuma senha armazenada.
- **Duas travas para segredos no Next.js:** sem o prefixo `NEXT_PUBLIC_`, o valor não vai para o navegador; com `import "server-only"`, o build quebra se um componente de cliente importar o arquivo.
- **Falhar cedo:** validar as variáveis de ambiente quando o servidor sobe mostra o nome da que falta, em vez de um erro confuso no meio do uso. A mensagem traz só o nome, nunca o valor.
- **Repositório público:** qualquer segredo commitado é encontrado por robôs em minutos. Apagar o arquivo não resolve; é preciso revogar a chave.

## IA no produto

- **Tokens:** a IA cobra por pedaços de texto, com preço de entrada e preço de saída (a saída é mais cara).
- **Modelo pequeno primeiro.** O Haiku custa ~20x menos que o Sonnet. Subir de modelo só quando os testes mostrarem que a qualidade não basta.
- **Testar IA:** o código ao redor da IA é testado com um modelo falso (previsível e de graça); a qualidade das respostas é medida com evals.

- **CI dentro de uma imagem Docker pronta:** o job do CI roda na imagem oficial do Playwright, que já traz o Chromium e os pacotes do Linux. Antes, instalar esses pacotes dependia de um espelho do Ubuntu que às vezes ficava lento (5 minutos a 117 kB/s). Dentro do container, os serviços (o Postgres) são encontrados pelo nome (`db`), não por `localhost`. A versão da imagem precisa ser a mesma do `@playwright/test`.
- **Segredo no CI não é vazamento:** os segredos do GitHub ficam num cofre criptografado, ninguém lê o valor de volta, aparecem como `***` nos logs e não são entregues a PRs de forks. Vazar é a chave aparecer no código, no navegador ou num log. O CI usa só o token da TMDB (leitura) e um Postgres descartável; a chave do banco de produção vai existir só na Vercel.

## Testes

- **E2E (Playwright):** um navegador de verdade abre o app de produção e faz o que uma pessoa faria (digitar, clicar, voltar). É o único jeito de testar componentes de servidor `async` e comportamentos que só existem com o Next rodando, como a página anterior escondida (o bug do áudio) e o `noindex` do "não encontrado".
- **Testar com dados que mudam:** contra a TMDB real, a lista de filmes muda toda semana. Por isso os testes comparam a tela com ela mesma ("o título do cartão clicado é o título dos detalhes"), e não com um filme específico.
- **Testar o erro sem simular nada:** uma segunda cópia do app sobe com um token que a TMDB recusa. Assim o teste vê a mensagem de erro de verdade, com o mesmo build, sem código novo no app.
- **Sabotagem controlada (prova de que o teste protege):** desfazer a correção do áudio de propósito fez o teste E2E falhar; procurar um texto que existe no build fez o teste de segurança acusar. Teste que nunca foi visto falhando pode estar testando nada.

- **Simular a rede com a ferramenta de teste, não com o design do código:** a primeira versão do acesso à TMDB era uma "fábrica" que recebia o `fetch` por parâmetro só para os testes. O revisor apontou que isso é cerimônia: o Vitest já troca o `fetch` global (`vi.stubGlobal`). O código voltou a ser funções simples, como na documentação, e os testes continuam sem rede.
- **Função pura recebe a data por parâmetro** (`toMovie(raw, today)`): aí sim faz sentido, porque é a própria regra ("lançamento futuro") que depende da data, e o teste fica trivial.
- **Teste com dados falsos não prova que o formato real bate.** Por isso, uma checagem manual única contra a TMDB real confirmou os schemas, sem virar teste do CI (que não pode depender de rede).
- **Troféu de testes:** o peso maior nos testes de integração, que dão a melhor relação entre confiança e custo.
- **Teste instável é pior que nenhum teste:** ensina o time a ignorar o CI, e um dia o bug real passa como "aquele teste instável de novo".
- **Vitest × Testing Library:** o Vitest roda os testes e compara resultados; o Testing Library desenha componentes React numa tela simulada (jsdom) e procura elementos como um usuário faria. Função pura só precisa do Vitest.
- **TypeScript confere o tipo, o teste confere o resultado.** Somar em vez de dividir numa média continua sendo um número: só o teste pega.
- **CI é a mesma verificação de sempre, rodando num computador neutro.** Ele instala tudo do zero num Linux limpo, com as versões fixadas, e pega o "na minha máquina funciona". A proteção da `main` transforma o CI de aviso em regra: sem verde, sem merge.
- **Proteção da `main` mesmo trabalhando sozinho:** nada entra sem PR e CI verde, então a `main` está sempre funcionando, e é dela que o deploy sai.
- **Push protection:** o GitHub recusa o push se encontrar uma chave de API no código, antes de ela ficar pública.
- **Privilégio mínimo:** o CI recebe só permissão de leitura (`permissions: contents: read`). Se uma dependência maliciosa rodar no CI, ela não consegue alterar o repositório.
- **`.env.example` não se preenche:** ele é o modelo. Em outra máquina, copia-se para `.env.local` e preenche-se a cópia.
- **Uma verificação que nunca falha não protege nada.** Ao configurar lint, tipos ou testes, coloque um erro de propósito e confira se ela reprova.
- **Testes são a especificação legível** para quem não lê o código linha por linha.

## UI

- **Design tokens < componentes < design system.** Tokens são decisões visuais com nome (`primary`); componentes são feitos com tokens; o design system é tudo isso junto com as regras de uso. O MovieMood antigo já usava tokens no `@theme`.

## Ferramentas

- **Docker Compose:** o banco de desenvolvimento é descrito num arquivo (`docker-compose.yml`) e sobe igual em qualquer máquina com `pnpm db:up`. Apagar e recriar é seguro.
- **Banco de testes separado:** os testes podem apagar dados à vontade, então usam o `moviemood_test`. O primeiro teste de banco confere justamente isso: se um dia apontar para o banco errado, ele reprova.
- **Prisma 7:** a URL do banco fica no `prisma.config.ts` (não mais no schema), o cliente é gerado para dentro de `src/generated` e conversa com o Postgres por um *driver adapter* (`pg`). O `postinstall` gera o cliente após cada `pnpm install`.
- **`latest` nem sempre é estável:** no npm, o `latest` do Prisma apontava para uma versão *release candidate*. Conferir `pnpm view <pacote> dist-tags` antes de fixar a versão.
- **Singleton do cliente do banco:** em desenvolvimento o Next.js recarrega os módulos a cada alteração; guardar o cliente em `globalThis` evita abrir conexões novas a cada recarga.
- **shadcn/ui não é uma biblioteca comum:** `shadcn add` copia o código do componente para `src/components/ui/`. O componente usa os tokens (`bg-primary`), então já nasce com a cara do projeto.
- **Regra virando verificação automática:** "cores só por tokens" é uma regra do ESLint (`no-restricted-syntax` em `eslint.config.mjs`). Regra que depende só de lembrar é esquecida; regra no CI não. Começou como um teste com regex e virou ESLint depois da revisão: regra de código se verifica com a ferramenta feita para isso, que também mostra o erro no editor.
- **Cada ferramenta de qualidade pega um tipo de erro:** Prettier = aparência; ESLint = padrões suspeitos; TypeScript = tipos que não encaixam; Vitest = comportamento errado. `pnpm check` roda as quatro.
- **`noUncheckedIndexedAccess`:** `lista[0]` pode ser `undefined`, e o TypeScript passa a obrigar a tratar esse caso (ex.: uma busca na TMDB sem resultados).
- **pnpm:** uma cópia de cada pacote na máquina (links nos projetos) e nada de dependências fantasmas. Num projeto pnpm, nunca rodar `npm install`.
- **Versões fixadas** (`packageManager`, `.nvmrc`, `engines`, lockfile) evitam o "na minha máquina funciona".
- **npm e pnpm bloqueiam scripts de instalação por padrão:** proteção contra pacotes maliciosos que executam código ao serem instalados.
- **Projeto dentro do OneDrive:** a sincronização pode travar arquivos do `node_modules` durante a instalação ("failed to rename staging directory"). Tentar de novo costuma resolver.
- **`.gitattributes` com `eol=lf`:** o aviso "CRLF will be replaced by LF" é ele padronizando as quebras de linha do Windows.
- **Push recusado em SSH sem chave cadastrada:** trocar o remoto para HTTPS (`git remote set-url origin <url https>`).
