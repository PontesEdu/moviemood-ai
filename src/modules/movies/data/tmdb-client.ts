import type { z } from 'zod'
import type { Movie, MovieDetails } from '../schemas/movie'
import { tmdbMovieDetailsSchema, tmdbMovieListSchema } from '../schemas/tmdb'
import { toMovie, toMovieDetails } from '../services/to-movie'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

/** Falha ao falar com a TMDB: rede, status inesperado ou resposta fora do formato (CA-11). */
export class TmdbError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'TmdbError'
  }
}

type TmdbClientOptions = {
  token: string
  /** Injetável para os testes simularem a TMDB sem rede. */
  fetch?: typeof fetch
  now?: () => Date
}

/**
 * Cliente da TMDB sem dependência do Next.js (fácil de testar).
 * Toda chamada leva o token, o idioma pt-BR e a região BR (D5) e tem a resposta validada (D1).
 */
export function createTmdbClient({
  token,
  fetch: fetchFn = fetch,
  now = () => new Date(),
}: TmdbClientOptions) {
  async function request<T>(
    path: string,
    schema: z.ZodType<T>,
    params: Record<string, string> = {},
  ): Promise<T | null> {
    const url = new URL(`${TMDB_BASE_URL}${path}`)
    url.search = new URLSearchParams({
      language: 'pt-BR',
      region: 'BR',
      ...params,
    }).toString()

    let response: Response
    try {
      response = await fetchFn(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      })
    } catch (error) {
      throw new TmdbError(`Falha de rede ao chamar a TMDB (${path})`, {
        cause: error,
      })
    }

    if (response.status === 404) return null
    if (!response.ok) {
      throw new TmdbError(`A TMDB respondeu ${response.status} (${path})`)
    }

    const parsed = schema.safeParse(
      await response.json().catch(() => undefined),
    )
    if (!parsed.success) {
      throw new TmdbError(
        `Resposta da TMDB fora do formato esperado (${path})`,
        {
          cause: parsed.error,
        },
      )
    }
    return parsed.data
  }

  async function list(
    path: string,
    params?: Record<string, string>,
  ): Promise<Movie[]> {
    const data = await request(path, tmdbMovieListSchema, params)
    if (!data) throw new TmdbError(`Lista não encontrada na TMDB (${path})`)
    const today = now()
    return data.results.map((movie) => toMovie(movie, today))
  }

  return {
    trendingThisWeek: () => list('/trending/movie/week'),
    topRated: () => list('/movie/top_rated'),
    search: (query: string) =>
      list('/search/movie', { query, include_adult: 'false' }),

    /** Retorna null quando o filme não existe (CA-08). */
    async movieDetails(id: number): Promise<MovieDetails | null> {
      if (!Number.isSafeInteger(id) || id <= 0) return null
      const data = await request(`/movie/${id}`, tmdbMovieDetailsSchema, {
        append_to_response: 'credits,videos,similar',
        // Os vídeos vêm em português ou inglês, para a escolha do trailer (CA-09).
        include_video_language: 'pt,en',
      })
      return data ? toMovieDetails(data, now()) : null
    },
  }
}

export type TmdbClient = ReturnType<typeof createTmdbClient>
