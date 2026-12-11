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
  actions/      → entrada do servidor: Server Actions e handlers (validam e autorizam)
  services/     → regras de negócio, sem dependência do Next.js (fáceis de testar)
  data/         → acesso a dados: banco (Prisma), TMDB, LLM
  schemas/      → validação com Zod e tipos compartilhados
```

O fluxo é sempre `components → actions → services → data`. Uma camada não pula a seguinte, e `services` nunca importa de `components`.

## Regras

- As páginas em `src/app/` são **finas**: só montam a tela usando os componentes e as ações dos módulos.
- Um módulo pode usar a interface pública de outro (o que ele exporta), mas não deve acessar o `data/` de outro módulo diretamente.
- Código de servidor (acesso a banco, chaves, LLM) nunca é importado por componentes de cliente ([RNF-01](../../docs/product/prd.md)).
