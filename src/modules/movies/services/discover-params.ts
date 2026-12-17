import type { DiscoverFilters } from '../schemas/discover'
import { toBrazilIsoDate } from './format'

/**
 * Piso de votos em /descobrir (spec 002, D4 e CA-05). Sem ele, ordenar por nota
 * só traz filmes com 1 voto e nota 10.
 */
export const MIN_VOTE_COUNT = 50

const SORT_BY: Record<DiscoverFilters['ordem'], string> = {
  populares: 'popularity.desc',
  'bem-avaliados': 'vote_average.desc',
  recentes: 'primary_release_date.desc',
  antigos: 'primary_release_date.asc',
}

const RUNTIME_PARAMS: Record<
  NonNullable<DiscoverFilters['duracao']>,
  Record<string, string>
> = {
  'ate-90': { 'with_runtime.lte': '90' },
  'ate-120': { 'with_runtime.lte': '120' },
  'mais-120': { 'with_runtime.gte': '121' },
}

/**
 * Converte os filtros de /descobrir nos parâmetros do /discover/movie da TMDB.
 * `today` vem de quem chama, lido dentro da função com cache (docs do Next:
 * "Cache the timestamp alongside the data").
 */
export function toTmdbDiscoverParams(
  filters: DiscoverFilters,
  today: Date,
): Record<string, string> {
  const todayIso = toBrazilIsoDate(today)
  const period = releasePeriod(filters.decada)
  // Só filmes já lançados (CA-06): o período nunca termina depois de hoje.
  const releasedUntil = period.to && period.to < todayIso ? period.to : todayIso

  const params: Record<string, string> = {
    sort_by: SORT_BY[filters.ordem],
    page: String(filters.pagina),
    include_adult: 'false',
    'vote_count.gte': String(MIN_VOTE_COUNT),
    'primary_release_date.lte': releasedUntil,
  }

  if (period.from) params['primary_release_date.gte'] = period.from
  if (filters.genero) params.with_genres = String(filters.genero)
  if (filters.duracao) Object.assign(params, RUNTIME_PARAMS[filters.duracao])
  if (filters.nota) params['vote_average.gte'] = String(filters.nota)

  return params
}

function releasePeriod(decade: DiscoverFilters['decada']): {
  from?: string
  to?: string
} {
  if (!decade) return {}
  if (decade === 'antes-1950') return { to: '1949-12-31' }

  const start = Number(decade)
  return { from: `${start}-01-01`, to: `${start + 9}-12-31` }
}
