# ADR-0008: UI e design system

- **Status:** Aceito
- **Data:** 2026-12-11
- **Requisitos relacionados:** RF-01 a RF-13 (todas as telas), RNF-05, RNF-06, RNF-07
- **Depende de:** ADR-0002 (Next.js com Server Components)

## Contexto

O MovieMood AI é uma nova versão do MovieMood. O visual do projeto antigo é a **referência**, e o código dele não será copiado. A identidade visual antiga:

- **Tema escuro**, com clima de cinema: fundo `#0a0c11`, cartões `#12151c`, texto `#f2f3f5`, texto secundário `#a3aab8`.
- **Cor de destaque âmbar** `#f5b544`, usada em botões principais, links ativos e no logo.
- **Fontes:** *Geist* para textos e *Bricolage Grotesque* para títulos.
- **Fundo em grade sutil** que esmaece a partir do topo; destaque (hero) com a imagem do filme em tela cheia; *chips* de humor; grade de pôsteres com a nota no canto.

O novo projeto tem mais telas e componentes mais complexos que o antigo: filtros combináveis, diálogos de login, menus, avaliação com estrelas, carregamentos e mensagens de erro. Também precisa cumprir **acessibilidade** (RNF-06): navegação por teclado, foco visível, leitores de tela.

### Conceitos

- **Design system:** o conjunto de **decisões visuais reutilizáveis** (cores, tipografia, espaçamentos, componentes) que mantém o app coerente. Em vez de escolher uma cor a cada tela, usa-se um *token* com nome, como `primary`.
- **Design tokens:** variáveis com significado (`--color-primary`), e não com valor (`--amber-400`). Se a marca mudar de cor, muda-se um lugar só.
- **Componentes "headless" (sem estilo):** bibliotecas como Radix e Base UI entregam o **comportamento acessível** (foco, teclado, ARIA) e deixam o visual por nossa conta. Construir um menu suspenso ou um diálogo acessível do zero é surpreendentemente difícil.

## Critérios de decisão

1. Acessibilidade correta sem esforço heroico.
2. Liberdade para recriar a identidade visual do MovieMood (nada de "cara de biblioteca pronta").
3. Compatibilidade com Server Components (ADR-0002) e desempenho (RNF-05).
4. Facilidade para a IA gerar código consistente e para o dono do produto revisar.
5. Mercado.

## Parte 1: estilização

| Opção | Prós | Contras |
|---|---|---|
| **Tailwind CSS v4** | Padrão do mercado em projetos React novos; tokens declarados em CSS (`@theme`); nenhum custo em tempo de execução; você já usa; a IA gera Tailwind com muita consistência | Classes longas no HTML |
| **CSS Modules** | CSS puro, isolado por componente | Mais arquivos; tokens e padrões precisam de mais disciplina |
| **CSS-in-JS em tempo de execução** (styled-components, Emotion) | Estilos em JavaScript | Funciona mal com Server Components e pesa no desempenho; perdeu espaço no ecossistema Next.js atual |

**Recomendação: Tailwind CSS v4.**

## Parte 2: componentes

| Opção | Prós | Contras |
|---|---|---|
| **shadcn/ui** | Os componentes são **copiados para o nosso repositório**: o código é nosso, totalmente customizável; usa primitivas headless acessíveis por baixo (Radix ou Base UI); estilizado com Tailwind e tokens; muito usado no mercado e muito bem conhecido pelas IAs; você já usou no `pizzashop-web` | Atualizações não chegam sozinhas (o código é nosso); é preciso manter a disciplina dos tokens |
| **Biblioteca completa** (MUI, Mantine, Chakra) | Muitos componentes prontos | Visual próprio difícil de sobrescrever (briga com o tema); bundle maior; algumas têm limitações com Server Components |
| **Do zero** | Controle total | Acessibilidade de diálogos, menus e selects é fácil de errar; muito tempo gasto em algo que não é o diferencial do produto |

**Recomendação: shadcn/ui**, com o tema do MovieMood aplicado pelos tokens.

## Parte 3: demais escolhas

| Item | Recomendação | Motivo |
|---|---|---|
| Ícones | **lucide-react** | Padrão do shadcn/ui; importa só os ícones usados |
| Fontes | **Geist e Bricolage Grotesque via `next/font`** | As fontes são servidas pelo nosso próprio domínio, sem "pulo" de layout ao carregar (RNF-05) |
| Tema | **Só escuro no MVP**, com tokens organizados para permitir um tema claro no futuro | O clima de cinema é parte da identidade; dois temas dobram o trabalho de revisão visual |
| Imagens | **Componente de imagem do Next.js** para pôsteres e fundos da TMDB | Tamanhos responsivos e carregamento sob demanda (RNF-05) |
| Componentes de IA | Avaliar o **AI Elements** (componentes de interface para IA baseados em shadcn/ui) quando chegar a conversa da v2 | O RF-11 do MVP não é um chat; não há necessidade agora |

## Como o design será trabalhado

Não existe Figma neste projeto. O fluxo será:

1. Os **tokens** (cores, fontes, raios, espaçamentos) são definidos uma vez, a partir do MovieMood antigo.
2. Para cada tela nova, o Claude propõe o layout usando a tela antiga como referência, quando ela existir.
3. A revisão visual acontece no **deploy de preview do PR** (ADR-0003), no celular e no desktop.
4. Checagem de acessibilidade em todo PR com tela nova: navegação por teclado, foco visível e contraste.

## Recomendação final

**Tailwind CSS v4 + shadcn/ui + lucide-react + `next/font`, só com tema escuro no MVP, recriando a identidade do MovieMood através de design tokens.**

## Decisão

**Tailwind CSS v4 + shadcn/ui + lucide-react + `next/font`**, só com tema escuro no MVP, recriando a identidade do MovieMood através de design tokens. O design system é **leve**: poucos tokens, os componentes do shadcn/ui mais os componentes próprios do produto, e as regras de uso registradas no `CLAUDE.md`.

## Consequências

- **Positivas:** acessibilidade dos componentes complexos garantida pelas primitivas; identidade visual própria; o código dos componentes é nosso; a IA gera interface consistente.
- **Negativas e riscos aceitos:** é preciso disciplina para sempre usar tokens (nada de cor solta como `#f5b544` no meio de um componente); as atualizações do shadcn/ui são manuais.
- **Regra que passa a valer:** cores, fontes e raios **só por tokens**. Um valor visual repetido em mais de um lugar vira token.
- **O que faria esta decisão ser revista:** necessidade de tema claro, ou de um design system compartilhado com outros produtos.
