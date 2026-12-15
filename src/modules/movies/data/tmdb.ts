import 'server-only'
import { cacheLife } from 'next/cache'
import { env } from '@/lib/env'
import { createTmdbClient } from './tmdb-client'

// Ponto de acesso à TMDB usado pelas páginas: o token fica só aqui (RNF-01)
// e cada função tem o seu tempo de cache (spec 001, D2).

const tmdb = createTmdbClient({ token: env.TMDB_READ_TOKEN })

export async function getTrendingMovies() {
  'use cache'
  cacheLife('hours')
  return tmdb.trendingThisWeek()
}

export async function getTopRatedMovies() {
  'use cache'
  cacheLife('hours')
  return tmdb.topRated()
}

export async function searchMovies(query: string) {
  'use cache'
  cacheLife('hours')
  return tmdb.search(query)
}

export async function getMovieDetails(id: number) {
  'use cache'
  cacheLife('days')
  return tmdb.movieDetails(id)
}
