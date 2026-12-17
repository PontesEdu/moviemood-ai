# Spec 001: Descoberta básica (home, busca e detalhes)

- **Status:** Aprovada (em implementação)
- **Requisitos:** RF-01, RF-02, RF-04, RNF-01, RNF-05, RNF-06, RNF-07, RNF-10, RNF-11
- **ADRs relacionados:** 0002 (Next.js, módulos), 0003 (sem recursos exclusivos da Vercel), 0007 (testes), 0008 (UI)

## Objetivo

Qualquer pessoa, sem conta, abre o MovieMood AI, vê o que está em alta, busca um filme pelo título e abre a página de detalhes dele. É a base sobre a qual as próximas funcionalidades (filtros, watchlist, IA) vão se apoiar.

## Escopo

**Dentro:**

- Home com destaque da semana e duas listas: "Em alta esta semana" e "Mais bem avaliados".
- Busca por título, com o termo na URL.
- Página de detalhes com sinopse, nota, ano, duração, gêneros, elenco principal, trailer e filmes semelhantes.
- Cabeçalho com logo, busca e navegação; rodapé com a atribuição da TMDB (RNF-11).
- Estados de carregamento, vazio e erro em todas as telas.
- Camada de acesso à TMDB no servidor, com cache e validação das respostas.

**Fora (e onde fica):**

| Item | Onde |
|---|---|
| Atalhos de humor e filtros (gênero, ano, duração, nota) | Spec 002 |
| Onde assistir (streamings no Brasil) | Spec 002 |
| Adicionar à watchlist, "já assisti" | Spec 004 (exige contas, spec 003) |
| Busca em linguagem natural com IA | Spec 005 |
| Séries de TV | Fora do MVP (PRD, seção 7) |

## Experiência do usuário

| Rota | Tela | Conteúdo |
|---|---|---|
| `/` | Home | Destaque (filme mais em alta, com imagem de fundo, nota, ano, gêneros, sinopse e botão "Ver detalhes"), "Em alta esta semana" e "Mais bem avaliados" (até 12 filmes cada) |
| `/busca?q=duna` | Busca | Campo de busca preenchido e grade de resultados |
| `/filme/438631` | Detalhes | Fundo, pôster, título, nota, ano, duração, gêneros, frase de efeito, sinopse, até 8 nomes do elenco, trailer e até 12 filmes semelhantes (as recomendações da TMDB, mais relevantes que o endpoint `similar`) |

**Cartão de filme** (usado em todas as grades): pôster, nota no canto, título e ano. O cartão inteiro é um link para os detalhes.

**Estados:**

| Estado | Comportamento |
|---|---|
| Carregando | Esqueletos no formato do conteúdo (cartões cinza), nunca tela em branco |
| Busca sem resultados | "Nenhum filme encontrado para *termo*." com sugestão de revisar a grafia |
| Filme inexistente | Página "Filme não encontrado" com link para a home, marcada com `noindex` (veja o CA-08) |
| TMDB fora do ar | Mensagem "Não foi possível carregar os filmes agora" com botão "Tentar de novo"; o restante da página continua funcionando |
| Filme sem pôster | Imagem substituta neutra com o título |
| Filme sem trailer, elenco ou semelhantes | A seção não aparece |
| Lançamento futuro | Não mostra nota; mostra a data de estreia |

## Critérios de aceite

**Home**

- **CA-01:** Dado que a TMDB está disponível, quando abro `/`, então vejo o destaque e as duas listas, com títulos e sinopses em português.
- **CA-02:** Quando clico em qualquer cartão ou em "Ver detalhes", vou para `/filme/<id>` daquele filme.

**Busca**

- **CA-03:** Quando digito "duna" no campo de busca, a URL vira `/busca?q=duna` e os resultados aparecem sem eu precisar apertar Enter, com espera de ~300 ms após a última tecla (não faz uma busca por letra).
- **CA-04:** Quando abro `/busca?q=duna` diretamente (link compartilhado ou recarregando a página), vejo os mesmos resultados.
- **CA-05:** Termos com menos de 2 caracteres ou só espaços não disparam busca; termos com mais de 100 caracteres são cortados.
- **CA-06:** Busca sem resultados mostra a mensagem de vazio.

**Detalhes**

- **CA-07:** `/filme/<id>` mostra todos os dados listados acima, em português, com a duração formatada (ex.: "2h 35min").
- **CA-08:** `/filme/abc`, `/filme/-1` e um ID que não existe na TMDB mostram "Filme não encontrado", com link para a home, e a página não é indexada (`noindex`). *Ajustado no PR 4: com streaming (Cache Components), o status HTTP sai 200 antes de a TMDB responder; o Next marca a página com `noindex` (docs: `loading.md`, "Status codes").*
- **CA-09:** O trailer é o vídeo oficial do YouTube em português, se existir; senão, o oficial em inglês; senão, a seção não aparece. O vídeo só carrega quando o usuário clica (a página não baixa o player do YouTube de cara).

**Segurança e dados**

- **CA-10:** O token da TMDB nunca aparece no navegador: nenhuma chamada à TMDB sai do navegador e o token não está nos arquivos estáticos do build.
- **CA-11:** Respostas da TMDB fora do formato esperado são tratadas como erro (estado de erro), nunca quebram a página com uma exceção.

**Qualidade**

- **CA-12:** Todas as telas funcionam por teclado (foco visível, ordem lógica) e todas as imagens têm `alt` com o título do filme.
- **CA-13:** As telas funcionam a partir de 360 px de largura, sem rolagem horizontal.
- **CA-14:** O rodapé mostra o logo e o aviso de atribuição da TMDB.

## Decisões técnicas

São decisões da funcionalidade, sem ADR próprio. Aprovar a spec aprova estas recomendações.

| # | Decisão | Opções | Recomendação |
|---|---|---|---|
| D1 | **Como buscar dados da TMDB** | (a) `fetch` direto na página; (b) camada `data/tmdb.ts` no módulo `movies`, com respostas validadas por Zod | **(b).** Um único lugar com o token, o idioma e o tratamento de erro; a validação transforma "a TMDB mudou o formato" num erro controlado (CA-11) |
| D2 | **Cache das respostas** | (a) sem cache; (b) `"use cache"` com tempo de vida por tipo de dado | **(b):** listas em alta e mais bem avaliados por **1 hora**, detalhes de filme por **1 dia**, busca por **1 hora**. Menos chamadas à TMDB (limites de uso) e páginas mais rápidas (RNF-05) |
| D3 | **Imagens da TMDB** | (a) otimizador de imagens da Vercel; (b) `next/image` com um *loader* que escolhe o tamanho pronto da TMDB (w185, w342, w500, w780, w1280) | **(b).** A TMDB já serve vários tamanhos; o otimizador da Vercel tem cota no plano gratuito e seria um recurso exclusivo dela (ADR-0003) |
| D4 | **Busca enquanto digita** | (a) só com Enter; (b) termo na URL, com espera de 300 ms, renderizada no servidor | **(b).** Atende o RF-02 e o CA-04 (URL compartilhável), e o token fica no servidor. Na página de busca, apagar o termo (inclusive pelo X ou Esc) tira os resultados e mostra a dica; sem resultados, há um link "Voltar para o início" |
| D5 | **Idioma e região** | — | `language=pt-BR` e `region=BR` em todas as chamadas |
| D6 | **Trailer** | (a) iframe do YouTube direto; (b) imagem do vídeo com botão, iframe só ao clicar, usando `youtube-nocookie.com` | **(b).** Página mais leve e sem cookies de rastreamento antes do clique (RNF-08) |

## Desenho técnico

```
src/app/
  page.tsx                    → home (monta seções do módulo movies)
  busca/page.tsx              → busca
  filme/[id]/page.tsx         → detalhes (+ not-found.tsx, loading.tsx)
src/modules/movies/
  data/tmdb.ts                → cliente HTTP da TMDB (server-only, token, idioma, erros)
  schemas/                    → schemas Zod das respostas e tipos do domínio (Movie, MovieDetails)
  services/                   → regras: escolher trailer, formatar duração, montar o destaque
  components/                 → MovieCard, MovieGrid, Hero, SearchBox, TrailerButton, esqueletos
src/components/               → Header e Footer do app
src/lib/tmdb-image-loader.ts  → loader do next/image (D3)
```

Fluxo: página (servidor) → serviço → `data/tmdb.ts` (com `"use cache"`) → API da TMDB. O navegador só recebe HTML e as imagens; o único componente de cliente com lógica é o campo de busca (atualiza a URL) e o botão do trailer.

## Plano de testes

| O quê | Tipo | Exemplos |
|---|---|---|
| Regras de `services/` | Unitário | Escolha do trailer (CA-09); duração "2h 35min"; ano de lançamento futuro sem nota; normalização do termo de busca (CA-05) |
| `data/tmdb.ts` | Integração com respostas simuladas da TMDB | Envia token, idioma e região; resposta fora do formato vira erro controlado (CA-11); 404 da TMDB vira "não encontrado" (CA-08) |
| Componentes | Testing Library | Cartão com link e `alt` corretos (CA-02, CA-12); estados de vazio e de filme sem pôster |
| Fluxos | Playwright (primeiro E2E do projeto) | Home → detalhes; buscar "duna" → resultado → detalhes; sem resultados; não encontrado; trailer; 360 px; TMDB fora do ar (segunda cópia do app com token inválido). *Ajustado no PR 5 (decisão do dono do produto): contra a TMDB real, com o token que o CI já tem; os testes comparam o que aparece na tela, nunca filmes específicos, porque a lista muda* |
| Segurança | Automatizado no build | Token ausente dos arquivos estáticos (CA-10) |

Os testes de unidade e de integração nunca chamam a TMDB real; o E2E usa a TMDB real (decisão do dono do produto no PR 5).

## Riscos

| Risco | Mitigação |
|---|---|
| Limites de uso da TMDB | Cache (D2) e busca com espera de 300 ms (D4) |
| Textos sem tradução para português | A TMDB devolve o texto original quando não há tradução; aceito no MVP |
| A TMDB muda o formato de uma resposta | Validação com Zod e estado de erro (CA-11) |
| Primeiro uso do Playwright aumenta o tempo do CI | Só o Chromium e só os fluxos dos critérios de aceite |

## Entrega em PRs

1. Camada da TMDB, schemas, serviços e testes (sem tela). ✅ PR #10
2. Layout (cabeçalho, rodapé com atribuição) e home. ✅ PR #14
3. Busca. ✅ PR #15
4. Página de detalhes. ✅ PR #16
5. Playwright com os fluxos E2E. ✅ PR #18
