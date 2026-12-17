import type {
  Movie,
  MovieDetails,
  WatchProvider,
  WatchProviders,
} from '../schemas/movie'
import type {
  TmdbMovie,
  TmdbMovieDetails,
  TmdbWatchProvider,
} from '../schemas/tmdb'
import { formatRuntime } from './format'
import { pickTrailer } from './pick-trailer'

const MAX_CAST = 8
const MAX_SIMILAR = 12

/**
 * Converte um filme da TMDB para o formato do domínio. `today` é lido dentro da
 * função com cache que chama esta (docs do Next: "Cache the timestamp alongside the data").
 */
export function toMovie(raw: TmdbMovie, today: Date): Movie {
  const releaseDate = /^\d{4}-\d{2}-\d{2}$/.test(raw.release_date)
    ? raw.release_date
    : null
  const isUpcoming = releaseDate !== null && releaseDate > toIsoDate(today)
  const hasVotes = raw.vote_count > 0

  return {
    id: raw.id,
    title: raw.title,
    overview: raw.overview,
    posterPath: raw.poster_path,
    backdropPath: raw.backdrop_path,
    releaseDate,
    year: releaseDate ? Number(releaseDate.slice(0, 4)) : null,
    rating:
      !isUpcoming && hasVotes ? Math.round(raw.vote_average * 10) / 10 : null,
    isUpcoming,
  }
}

/**
 * Filme obscuro: já lançado e sem nenhum voto (spec 002, CA-15). A busca os
 * esconde; lançamentos futuros ficam, porque ainda não podem ter votos.
 * (`rating` é null justamente para "sem votos" ou "lançamento futuro".)
 */
export function isObscure(movie: Movie): boolean {
  return movie.rating === null && !movie.isUpcoming
}

export function toMovieDetails(
  raw: TmdbMovieDetails,
  today: Date,
): MovieDetails {
  return {
    ...toMovie(raw, today),
    tagline: raw.tagline?.trim() || null,
    runtime: formatRuntime(raw.runtime),
    genres: raw.genres.map((genre) => genre.name),
    cast: raw.credits.cast.slice(0, MAX_CAST).map((person) => ({
      id: person.id,
      name: person.name,
      character: person.character?.trim() || null,
      profilePath: person.profile_path,
    })),
    trailer: pickTrailer(raw.videos.results),
    // "Quem viu também gostou" da TMDB: bem mais relevante que o endpoint
    // `similar`, que compara só gêneros e palavras-chave.
    similar: raw.recommendations.results
      .slice(0, MAX_SIMILAR)
      .map((movie) => toMovie(movie, today)),
    watchProviders: toWatchProviders(raw['watch/providers'].results.BR),
  }
}

type TmdbBrazilProviders = TmdbMovieDetails['watch/providers']['results']['BR']

/** Onde assistir no Brasil (spec 002, CA-11); null quando não há nenhuma opção (CA-14). */
function toWatchProviders(brazil: TmdbBrazilProviders): WatchProviders | null {
  if (!brazil) return null

  const providers: WatchProviders = {
    link: brazil.link,
    subscription: toProviderList(brazil.flatrate),
    free: toProviderList([...(brazil.free ?? []), ...(brazil.ads ?? [])]),
    rent: toProviderList(brazil.rent),
    buy: toProviderList(brazil.buy),
  }
  const hasAnyOption = [
    providers.subscription,
    providers.free,
    providers.rent,
    providers.buy,
  ].some((group) => group.length > 0)

  return hasAnyOption ? providers : null
}

/** Ordena pelo destaque da TMDB e tira serviços repetidos. */
function toProviderList(raw: TmdbWatchProvider[] = []): WatchProvider[] {
  const unique = new Map<number, TmdbWatchProvider>()
  for (const provider of raw) unique.set(provider.provider_id, provider)

  return [...unique.values()]
    .sort((a, b) => a.display_priority - b.display_priority)
    .map((provider) => ({
      id: provider.provider_id,
      name: provider.provider_name,
      logoPath: provider.logo_path,
    }))
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}
