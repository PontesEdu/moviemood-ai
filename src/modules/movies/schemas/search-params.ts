/**
 * Os parâmetros da URL como o Next os entrega a uma página (docs do Next:
 * page.js, "searchParams"). É entrada externa: cada página valida os seus
 * com Zod (schemas/search.ts, schemas/discover.ts).
 */
export type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>
