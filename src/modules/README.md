# Módulos

O MovieMood AI é um **monolito modular organizado por funcionalidade** ([ADR-0002](../../docs/decisions/0002-framework-e-arquitetura.md)). Cada pasta aqui é um módulo com uma responsabilidade:

| Módulo | Responsabilidade | Requisitos do PRD |
|---|---|---|
| `movies/` | Descoberta de filmes: busca, filtros, detalhes, onde assistir (dados da TMDB) | RF-01 a RF-06 |
| `library/` | Biblioteca do usuário: watchlist, filmes assistidos e notas, serviços de streaming | RF-08 a RF-10 |
| `auth/` | Sessão e login (Better Auth) | RF-07 |
| `ai/` | Funcionalidades de IA e o registro central de modelos | RF-11 a RF-14 |

## Camadas dentro de um módulo

Cada módulo segue a mesma divisão. As pastas são criadas quando houver código para elas:

```
modules/<modulo>/
  components/   → interface do módulo (React)
  actions/      → entrada do servidor para alterar dados: Server Actions (validam e autorizam)
  services/     → casos de uso e regras de negócio
  data/         → acesso a dados: banco (Prisma), TMDB, LLM
  schemas/      → validação com Zod e tipos
```

### Comparando com MVC e Clean Architecture

| Conceito conhecido | Aqui | Exemplo no projeto |
|---|---|---|
| View | Páginas (`src/app/`) e `components/` | A home, o cartão de filme |
| Controller | `actions/` (Server Actions) | "Adicionar à watchlist": valida com Zod, confere a sessão, chama o service |
| Use case | `services/` | `services/movies.ts`: busca, converte e guarda em cache |
| Regra de negócio pura | `services/` (funções sem I/O) | `to-movie.ts`, `pick-trailer.ts`, `format.ts` |
| Repository / gateway | `data/` | `data/tmdb.ts`: chama a TMDB e valida a resposta |
| DTO / validação | `schemas/` | `schemas/tmdb.ts` (formato externo), `schemas/movie.ts` (formato do app) |
| Entity | Models do Prisma | `prisma/schema.prisma` |

A diferença para o NestJS: não há classes, interfaces de repositório nem container de injeção de dependência. São **funções simples em arquivos separados por camada**, a forma mais comum em projetos Next.js.

### O fluxo

- **Leitura:** a página (Server Component) chama o service, que chama o data. Ex.: home → `getTrendingMovies()` → `fetchTrendingMovies()`.
- **Alteração:** o componente chama uma action, que valida, confere a sessão e chama o service.

As dependências vão sempre nesse sentido: `data` nunca importa de `services`, e `services` nunca importa de `components` nem de `actions`.

### Por que o navegador não acessa o banco

1. Todo arquivo de `data/` e todo service que usa segredos começa com `import 'server-only'`: se um componente de cliente o importar, o build quebra.
2. Server Components rodam no servidor; o navegador recebe só o HTML e os dados prontos.
3. Para alterar dados, o navegador só consegue chamar actions, e toda action confere a sessão.

## Regras

- As páginas em `src/app/` são **finas**: só montam a tela usando os componentes e as ações dos módulos.
- Um módulo pode usar a interface pública de outro (o que ele exporta), mas não deve acessar o `data/` de outro módulo diretamente.
- Código de servidor (acesso a banco, chaves, LLM) nunca é importado por componentes de cliente ([RNF-01](../../docs/product/prd.md)).
