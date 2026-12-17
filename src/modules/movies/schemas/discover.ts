import { z } from 'zod'

// Filtros da URL de /descobrir (spec 002): entrada externa, validada com Zod
// (CLAUDE.md, regra 4). Um valor desconhecido é ignorado, nunca vira erro (CA-04).

export const DECADES = [
  '2020',
  '2010',
  '2000',
  '1990',
  '1980',
  '1970',
  '1960',
  '1950',
  'antes-1950',
] as const
export const RUNTIMES = ['ate-90', 'ate-120', 'mais-120'] as const
export const MIN_RATINGS = ['6', '7', '8'] as const
export const SORT_ORDERS = [
  'populares',
  'bem-avaliados',
  'recentes',
  'antigos',
] as const

/** A TMDB não devolve páginas depois da 500 (CA-07). */
export const MAX_PAGE = 500

export const discoverParamsSchema = z.object({
  genero: z
    .string()
    .regex(/^[1-9]\d{0,5}$/)
    .transform(Number)
    .optional()
    .catch(undefined),
  decada: z.enum(DECADES).optional().catch(undefined),
  duracao: z.enum(RUNTIMES).optional().catch(undefined),
  nota: z.enum(MIN_RATINGS).transform(Number).optional().catch(undefined),
  ordem: z.enum(SORT_ORDERS).catch('populares'),
  pagina: z
    .string()
    .regex(/^[1-9]\d{0,2}$/)
    .transform(Number)
    .pipe(z.number().max(MAX_PAGE))
    .catch(1),
})

export type DiscoverFilters = z.infer<typeof discoverParamsSchema>

/** Link de /descobrir com os mesmos filtros e outra página (CA-07). */
export function discoverHref(filters: DiscoverFilters, page: number): string {
  const params = new URLSearchParams()
  if (filters.genero) params.set('genero', String(filters.genero))
  if (filters.decada) params.set('decada', filters.decada)
  if (filters.duracao) params.set('duracao', filters.duracao)
  if (filters.nota) params.set('nota', String(filters.nota))
  if (filters.ordem !== 'populares') params.set('ordem', filters.ordem)
  if (page > 1) params.set('pagina', String(page))

  const query = params.toString()
  return query ? `/descobrir?${query}` : '/descobrir'
}
