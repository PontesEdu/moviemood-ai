import type { Movie, MovieDetails } from '../schemas/movie'
import type { TmdbMovie, TmdbMovieDetails } from '../schemas/tmdb'
import { formatRuntime } from './format'
import { pickTrailer } from './pick-trailer'

const MAX_CAST = 8
const MAX_SIMILAR = 12

/** Converte um filme da TMDB para o formato do domínio. `today` vem de fora para o teste controlar a data. */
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
  }
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}
