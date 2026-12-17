import 'server-only'
import { cacheLife } from 'next/cache'
import {
  fetchDiscoverMovies,
  fetchGenres,
  fetchMovieDetails,
  fetchMoviesByTitle,
  fetchTopRatedMovies,
  fetchTrendingMovies,
} from '../data/tmdb'
import type { DiscoverFilters } from '../schemas/discover'
import { MAX_PAGE } from '../schemas/discover'
import type { DiscoverPage, Genre, Movie, MovieDetails } from '../schemas/movie'
import { toTmdbDiscoverParams } from './discover-params'
import { isObscure, toMovie, toMovieDetails } from './to-movie'

// Casos de uso da descoberta de filmes, chamados pelas páginas.
// Cada um guarda em cache o resultado já convertido, junto com a data usada
// na conversão (docs do Next: "Cache the timestamp alongside the data").
// "Lançamento futuro" pode ficar defasado no máximo pelo tempo do cache (D2).

export async function getTrendingMovies(): Promise<Movie[]> {
  'use cache'
  cacheLife('hours')
  const today = new Date()
  const { results } = await fetchTrendingMovies()
  return results.map((movie) => toMovie(movie, today))
}

export async function getTopRatedMovies(): Promise<Movie[]> {
  'use cache'
  cacheLife('hours')
  const today = new Date()
  const { results } = await fetchTopRatedMovies()
  return results.map((movie) => toMovie(movie, today))
}

export async function searchMovies(query: string): Promise<Movie[]> {
  'use cache'
  cacheLife('hours')
  const today = new Date()
  const { results } = await fetchMoviesByTitle(query)
  return results
    .map((movie) => toMovie(movie, today))
    .filter((movie) => !isObscure(movie))
}

/** Filmes de /descobrir (spec 002). Cada combinação de filtros tem o seu cache (D8). */
export async function discoverMovies(
  filters: DiscoverFilters,
): Promise<DiscoverPage> {
  'use cache'
  cacheLife('hours')
  const today = new Date()
  const result = await fetchDiscoverMovies(toTmdbDiscoverParams(filters, today))
  return {
    movies: result.results.map((movie) => toMovie(movie, today)),
    page: result.page,
    totalPages: Math.min(result.total_pages, MAX_PAGE),
  }
}

/** Os 19 gêneros da TMDB, em português; mudam raramente (D8). */
export async function getGenres(): Promise<Genre[]> {
  'use cache'
  cacheLife('days')
  const { genres } = await fetchGenres()
  return genres
}

/** Retorna null quando o filme não existe (CA-08). */
export async function getMovieDetails(
  id: number,
): Promise<MovieDetails | null> {
  'use cache'
  cacheLife('days')
  const details = await fetchMovieDetails(id)
  return details ? toMovieDetails(details, new Date()) : null
}
