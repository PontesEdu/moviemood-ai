import 'server-only'
import type { z } from 'zod'
import { env } from '@/lib/env'
import {
  tmdbDiscoverSchema,
  tmdbGenreListSchema,
  tmdbMovieDetailsSchema,
  tmdbMovieListSchema,
} from '../schemas/tmdb'

// Acesso à API da TMDB (o "repository" deste módulo).
// Toda chamada usa o token só no servidor (RNF-01), pede pt-BR e região BR (D5)
// e valida a resposta com Zod (D1). O cache fica em services/movies.ts.

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

export async function fetchTrendingMovies() {
  const path = '/trending/movie/week'
  const response = await tmdbFetch(path)
  return parseResponse(path, response, tmdbMovieListSchema)
}

export async function fetchTopRatedMovies() {
  const path = '/movie/top_rated'
  const response = await tmdbFetch(path)
  return parseResponse(path, response, tmdbMovieListSchema)
}

export async function fetchMoviesByTitle(query: string) {
  const path = '/search/movie'
  const response = await tmdbFetch(path, { query, include_adult: 'false' })
  return parseResponse(path, response, tmdbMovieListSchema)
}

/** Filmes de /descobrir: `params` já vem convertido dos filtros (services/discover-params.ts). */
export async function fetchDiscoverMovies(params: Record<string, string>) {
  const path = '/discover/movie'
  const response = await tmdbFetch(path, params)
  return parseResponse(path, response, tmdbDiscoverSchema)
}

export async function fetchGenres() {
  const path = '/genre/movie/list'
  const response = await tmdbFetch(path)
  return parseResponse(path, response, tmdbGenreListSchema)
}

/** Retorna null quando o filme não existe (CA-08). */
export async function fetchMovieDetails(id: number) {
  if (!Number.isSafeInteger(id) || id <= 0) return null

  const path = `/movie/${id}`
  const response = await tmdbFetch(path, {
    append_to_response: 'credits,videos,recommendations,watch/providers',
    // Vídeos em português ou inglês, para a escolha do trailer (CA-09).
    include_video_language: 'pt,en',
  })
  if (response.status === 404) return null
  return parseResponse(path, response, tmdbMovieDetailsSchema)
}

async function tmdbFetch(path: string, params: Record<string, string> = {}) {
  const url = new URL(`${TMDB_BASE_URL}${path}`)
  url.search = new URLSearchParams({
    language: 'pt-BR',
    region: 'BR',
    ...params,
  }).toString()

  try {
    return await fetch(url, {
      headers: {
        Authorization: `Bearer ${env.TMDB_READ_TOKEN}`,
        Accept: 'application/json',
      },
    })
  } catch (error) {
    throw new Error(`Falha de rede ao chamar a TMDB (${path})`, {
      cause: error,
    })
  }
}

// Erros são `Error` comuns: classes próprias não atravessam o 'use cache' de quem
// chama (docs do Next: use-cache.md, "Thrown errors"). A página trata com error.tsx (CA-11).
async function parseResponse<T>(
  path: string,
  response: Response,
  schema: z.ZodType<T>,
): Promise<T> {
  if (!response.ok) {
    throw new Error(`A TMDB respondeu ${response.status} (${path})`)
  }

  const parsed = schema.safeParse(await response.json().catch(() => null))
  if (!parsed.success) {
    throw new Error(`Resposta da TMDB fora do formato esperado (${path})`, {
      cause: parsed.error,
    })
  }
  return parsed.data
}
