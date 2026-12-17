# Spec 002: Filtros e onde assistir

- **Status:** Implementada
- **Requisitos:** RF-01 (atalhos de humor), RF-03, RF-05, RNF-01, RNF-05, RNF-06, RNF-07, RNF-10, RNF-11
- **ADRs relacionados:** 0002 (Next.js, módulos), 0003 (sem recursos exclusivos da Vercel), 0007 (testes), 0008 (UI)

## Objetivo

Qualquer pessoa, sem conta, encontra filmes combinando gênero, década, duração, nota mínima e ordem, com os filtros na URL. Na página de um filme, vê em quais serviços ele está disponível no Brasil (assinatura, grátis, aluguel ou compra).

## Escopo

**Dentro:**

- Página `/descobrir` com filtros combináveis e paginação, tudo na URL.
- Atalhos de humor na home: links para `/descobrir` com filtros prontos (ex.: "Quero rir" → comédias).
- Seção "Onde assistir" na página de detalhes, com a atribuição exigida à JustWatch.
- Busca sem os resultados obscuros (filmes sem nenhum voto), pendência da spec 001.
- Link para `/descobrir` no cabeçalho.

**Fora (e onde fica):**

| Item | Onde |
|---|---|
| Filtro "nos meus serviços" (RF-06) e serviços salvos no perfil (RF-10) | Spec 007 (exigem contas, spec 003) |
| Filtrar por serviço de streaming sem conta | Fora: o RF-06 cobre isso com o perfil |
| Vários gêneros ao mesmo tempo | Fora do MVP: um gênero por vez (D2) |
| Link direto para o filme dentro do serviço (deep link) | Não existe na API: a TMDB entrega só o link da página dela (D6) |

## Experiência do usuário

| Rota | Tela | Conteúdo |
|---|---|---|
| `/descobrir` | Descobrir | Filtros: gênero, década, duração, nota mínima e ordem. Grade de 20 filmes por página, com "Anterior" e "Próxima" |
| `/descobrir?genero=878&decada=1980&nota=7&ordem=nota` | Descobrir filtrado | Os campos aparecem preenchidos com os filtros da URL |
| `/` | Home | Acima das listas, "Qual é o seu humor hoje?" com os seis atalhos de humor (D9) |
| `/filme/438631` | Detalhes | Nova seção "Onde assistir": Assinatura, Grátis, Alugar e Comprar, cada uma com o logo e o nome dos serviços; "Ver todas as opções" leva à página do filme na TMDB; "Dados de JustWatch" |

**Filtros e valores:**

| Filtro | Opções | Parâmetro da URL |
|---|---|---|
| Gênero | Todos + os 19 gêneros da TMDB, em português | `genero` (ID da TMDB) |
| Década | Todas, 2020, 2010, 2000, 1990, 1980, 1970, 1960, 1950 e "Antes de 1950" | `decada` |
| Duração | Qualquer, até 1h30, até 2h, mais de 2h | `duracao` |
| Nota mínima | Qualquer, 6+, 7+, 8+ | `nota` |
| Ordem | Mais populares (padrão), Mais bem avaliados, Mais recentes, Mais antigos | `ordem` |
| Página | 1 a 500 | `pagina` |

**Estados:**

| Estado | Comportamento |
|---|---|
| Carregando | Esqueleto da grade, com os filtros já visíveis |
| Sem resultados | "Nenhum filme com esses filtros." e o link "Limpar filtros" |
| Valor inválido na URL | O filtro é ignorado, sem erro (ex.: `?nota=99` vira "Qualquer") |
| TMDB fora do ar | Mensagem de erro com "Tentar de novo" na grade; os filtros continuam na tela |
| Filme sem opções no Brasil | "Este filme não está disponível em streaming no Brasil no momento." (D7) |

## Critérios de aceite

**Descobrir**

- **CA-01:** `/descobrir` sem filtros mostra 20 filmes populares em cartões, iguais aos da home.
- **CA-02:** Os cinco filtros funcionam sozinhos e combinados. Ex.: ficção científica + anos 80 + até 2h + nota 7+ + mais bem avaliados mostra só filmes que atendem a todos.
- **CA-03:** Os filtros ficam na URL: abrir, recarregar ou compartilhar o link mostra os mesmos filmes e os campos preenchidos.
- **CA-04:** Valores inválidos na URL (`?genero=abc&nota=99&pagina=-1`) são ignorados, sem erro.
- **CA-05:** Nenhum filme com menos de 50 votos aparece em `/descobrir` (sem isso, "mais bem avaliados" só traz filmes com 1 voto e nota 10).
- **CA-06:** "Mais recentes" não mostra filmes que ainda não estrearam.
- **CA-07:** "Próxima" e "Anterior" mudam a página sem perder os filtros; não há "Próxima" na última página (nem depois da página 500, limite da TMDB).
- **CA-08:** Sem resultados, aparece "Nenhum filme com esses filtros." e "Limpar filtros" volta para `/descobrir`.
- **CA-09:** Os filtros são um formulário GET nativo, sem código de cliente: o link resultante é compartilhável e o "voltar" do navegador funciona. *Ajustado no PR 2:* a versão original pedia "funcionar sem JavaScript", o que não é possível com Cache Components: os resultados chegam por streaming e precisam de JavaScript para aparecer (docs do Next: guia de streaming).

**Atalhos de humor**

- **CA-10:** Cada atalho da home abre `/descobrir` com os filtros dele já aplicados e visíveis nos campos.

**Onde assistir**

- **CA-11:** A página de detalhes mostra os serviços do Brasil agrupados em Assinatura, Grátis, Alugar e Comprar, cada um com logo e nome. Grupos vazios não aparecem. *Ajustado no PR 4:* o logo é decorativo (`alt` vazio), porque o nome aparece ao lado; com `alt` igual ao nome, o leitor de tela leria o nome duas vezes.
- **CA-12:** "Ver todas as opções" leva à página do filme na TMDB, em nova aba.
- **CA-13:** A seção mostra "Dados de JustWatch" (exigência da TMDB para usar esses dados).
- **CA-14:** Filme sem nenhuma opção no Brasil mostra a mensagem do estado "Filme sem opções no Brasil".

**Busca**

- **CA-15:** A busca não mostra filmes com 0 votos, exceto lançamentos futuros (que ainda não podem ter votos).

**Gerais**

- **CA-16:** Os filtros têm rótulo e funcionam por teclado; a página `/descobrir` funciona a partir de 360 px, sem rolagem horizontal, e o texto do campo de busca do cabeçalho não aparece cortado.

## Conferência dos critérios (documentação e API real)

Passo adotado na retrospectiva da spec 001: cada critério foi conferido antes de a spec ser aprovada.

| Critério | Conferido em | Resultado |
|---|---|---|
| CA-02 | `/discover/movie` da TMDB (docs e chamada real) | `with_genres`, `primary_release_date.gte/lte`, `with_runtime.gte/lte`, `vote_average.gte`, `sort_by`. Ficção científica + anos 80 + até 2h + nota 7+ + 100 votos devolveu 32 filmes |
| CA-05 | Chamada real | Ordenar por nota sem piso de votos devolveu só filmes com 1 voto e nota 10. Com `vote_count.gte`, o problema some |
| CA-07 | Chamada real | A TMDB aceita até a página 500 (a 501 dá erro 400), com 20 filmes por página, mesmo informando mais páginas |
| CA-09 | Docs do Next (`next/form`) | Com `action` em texto, o formulário é um GET nativo. *A conferência não olhou o streaming:* sem JavaScript, os resultados não aparecem (achado pelo E2E no PR 2; critério ajustado) |
| CA-03, CA-04 | Docs do Next (`searchParams`) | Os parâmetros chegam à página como entrada externa e são validados com Zod, como na busca |
| CA-11, CA-12 | `/movie/{id}/watch/providers` (docs e chamada real) | Vem junto com os detalhes (`append_to_response=watch/providers`), numa chamada só. Para o Brasil, Duna trouxe `flatrate`, `rent`, `buy` e `link` (página da TMDB) |
| CA-13 | Docs da TMDB | "In order to use this data you must attribute the source of the data as JustWatch", sob pena de perder o acesso à API |
| CA-10 | Gêneros da TMDB (chamada real) | 19 gêneros em português; os IDs são fixos, então os atalhos podem apontar para eles |
| CA-15 | Chamada real | Na busca "duna", 12 dos 20 resultados têm de 0 a 5 votos |

## Decisões técnicas

| # | Decisão | Opções | Recomendação |
|---|---|---|---|
| D1 | **Como aplicar os filtros** | (a) botão "Filtrar"; (b) aplicar ao mudar cada campo | **(a).** Sem código de cliente (CA-09), e faz uma chamada à TMDB por decisão, não uma por campo alterado |
| D2 | **Gênero** | (a) um por vez; (b) vários | **(a).** Um `<select>` simples e acessível; vários gêneros quase sempre devolvem poucos filmes |
| D3 | **Ano ou década** | (a) década; (b) ano exato; (c) os dois | **(a).** O PRD aceita "ano ou década"; a década é um campo só e cobre o uso comum ("um filme dos anos 90") |
| D4 | **Piso de votos** | (a) sempre 50 votos em `/descobrir`; (b) só ao ordenar por nota | **(a).** Uma regra só, que também esconde os obscuros na ordem por popularidade |
| D5 | **Paginação** | (a) "Anterior" e "Próxima" na URL; (b) "Carregar mais" | **(a).** A página fica na URL (compartilhável) e é renderizada no servidor |
| D6 | **Link do "onde assistir"** | (a) página da TMDB; (b) site de cada serviço | **(a).** É o que a API oferece e o que a TMDB pede ("link to the provided TMDB URL") |
| D7 | **Filme sem opções no Brasil** | (a) mostrar a mensagem; (b) esconder a seção | **(a).** "Não está em streaming" também é informação útil para quem quer assistir |
| D8 | **Cache** | — | Filtros: 1 hora, como as listas da spec 001. Gêneros: 1 dia. "Onde assistir" vem com os detalhes (1 dia) |
| D9 | **Atalhos de humor** | (a) incluir nesta spec; (b) deixar para depois | **(a).** Cada atalho é só um link com filtros prontos; a spec 001 já os tinha empurrado para cá |

**Atalhos propostos (D9):** os seis humores do MovieMood antigo, agora com os filtros novos.

| Atalho | Filtros |
|---|---|
| Quero rir | Comédia |
| Quero tensão | Thriller |
| Quero adrenalina | Ação |
| Quero me emocionar | Drama, nota 7+ |
| Quero pensar | Mistério, nota 7+ |
| Quero me apaixonar | Romance |

## Desenho técnico

```
src/app/
  descobrir/page.tsx            → página de filtros (monta os componentes do módulo)
src/modules/movies/
  data/tmdb.ts                  → + fetchDiscoverMovies(filtros), fetchGenres(); detalhes passam a pedir watch/providers
  schemas/discover.ts           → filtros da URL (Zod): valores aceitos
  services/discover-params.ts   → conversão dos filtros para os parâmetros da TMDB (piso de votos, período, só lançados)
  schemas/tmdb.ts               → + schemas de discover, gêneros e watch/providers
  services/movies.ts            → + discoverMovies(filtros), getGenres() com cache
  services/to-movie.ts          → toMovieDetails passa a trazer watchProviders (só o Brasil, em grupos)
  components/discover-filters.tsx, discover-results.tsx, mood-shortcuts.tsx, where-to-watch.tsx
src/components/header.tsx       → link "Descobrir"
```

Fluxo igual ao da spec 001: página (servidor) → serviço com `"use cache"` → `data/tmdb.ts` → TMDB. Nenhum componente de cliente novo: os filtros são um formulário GET.

## Plano de testes

| O quê | Tipo | Exemplos |
|---|---|---|
| Filtros da URL → parâmetros da TMDB | Unidade | Cada filtro e a combinação; valores inválidos ignorados (CA-04); piso de votos sempre presente (CA-05); "mais recentes" com data máxima de hoje (CA-06); página limitada a 500 |
| `data/tmdb.ts` | Integração com `fetch` simulado | Discover e gêneros enviam os parâmetros certos; resposta fora do formato vira erro |
| Agrupar o "onde assistir" | Unidade | Grupos vazios somem; sem dados para o Brasil vira "sem opções" |
| Componentes | Testing Library | Filtros preenchidos a partir da URL; seção "Onde assistir" com logos, `alt`, link em nova aba e "Dados de JustWatch" |
| Fluxos | Playwright (contra a TMDB real) | Filtrar → URL → recarregar mantém (CA-02, CA-03); paginação, inclusive sem "Próxima" em `?pagina=500` (CA-07); sem resultados, inclusive com um gênero que não existe (CA-08); atalho de humor (CA-10); "Onde assistir" de um filme estável (CA-11 a CA-13); 360 px (CA-16) |

## Riscos

| Risco | Mitigação |
|---|---|
| Disponibilidade nos serviços muda (filmes entram e saem) | Cache de 1 dia; o E2E usa um filme estável e confere a estrutura, não serviços específicos |
| Perder o acesso à API por falta de atribuição | CA-13, com teste |
| Muitas combinações de filtros geram muitas entradas de cache | Cada entrada é pequena e expira em 1 hora |
| O piso de 50 votos esconde filmes legítimos e pouco conhecidos | Valor numa constante; revisar com o uso |

## Entrega em PRs

1. Dados: discover, gêneros e watch/providers na camada da TMDB, com testes. ✅ PR #21
2. Página `/descobrir` com filtros, paginação, link no cabeçalho e E2E. ✅ PR #22
3. Atalhos de humor na home, com E2E. ✅ PR #23
4. "Onde assistir" nos detalhes e busca sem obscuros, com E2E. ✅ PR #24
