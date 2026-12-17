import { afterEach, describe, expect, test, vi } from 'vitest'
import { env } from '@/lib/env'
import {
  fetchMovieDetails,
  fetchMoviesByTitle,
  fetchTopRatedMovies,
  fetchTrendingMovies,
} from './tmdb'

const movie = {
  id: 438631,
  title: 'Duna',
  overview: 'Paul Atreides...',
  poster_path: '/p.jpg',
  backdrop_path: '/b.jpg',
  release_date: '2021-10-21',
  vote_average: 7.8,
  vote_count: 12000,
}

const details = {
  ...movie,
  tagline: 'Além do medo, o destino aguarda.',
  runtime: 155,
  genres: [{ id: 878, name: 'Ficção científica' }],
  credits: { cast: [] },
  videos: { results: [] },
  recommendations: { results: [] },
}

// Simula a resposta da TMDB substituindo o fetch global.
function mockTmdbResponse(status: number, body: unknown) {
  const fetchMock = vi.fn<typeof fetch>(async () =>
    Response.json(body, { status }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function requestedUrl(fetchMock: ReturnType<typeof mockTmdbResponse>) {
  return new URL(String(fetchMock.mock.calls[0]?.[0]))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('acesso à TMDB', () => {
  test('envia o token, o idioma pt-BR e a região BR em toda chamada', async () => {
    const fetchMock = mockTmdbResponse(200, { results: [movie] })

    await fetchTrendingMovies()

    const url = requestedUrl(fetchMock)
    const headers = new Headers(fetchMock.mock.calls[0]?.[1]?.headers)
    expect(url.pathname).toBe('/3/trending/movie/week')
    expect(url.searchParams.get('language')).toBe('pt-BR')
    expect(url.searchParams.get('region')).toBe('BR')
    expect(headers.get('Authorization')).toBe(`Bearer ${env.TMDB_READ_TOKEN}`)
  })

  test('busca pelo título sem incluir conteúdo adulto', async () => {
    const fetchMock = mockTmdbResponse(200, { results: [movie] })

    const { results } = await fetchMoviesByTitle('duna')

    const url = requestedUrl(fetchMock)
    expect(url.searchParams.get('query')).toBe('duna')
    expect(url.searchParams.get('include_adult')).toBe('false')
    expect(results[0]?.title).toBe('Duna')
  })

  test('pede os detalhes com elenco, vídeos e semelhantes numa chamada só', async () => {
    const fetchMock = mockTmdbResponse(200, details)

    const result = await fetchMovieDetails(438631)

    const url = requestedUrl(fetchMock)
    expect(url.searchParams.get('append_to_response')).toBe(
      'credits,videos,recommendations',
    )
    expect(result?.runtime).toBe(155)
  })

  test('filme que não existe na TMDB vira "não encontrado" (CA-08)', async () => {
    mockTmdbResponse(404, { success: false })

    expect(await fetchMovieDetails(999999999)).toBeNull()
  })

  test.each([0, -1, Number.NaN, 1.5])(
    'ID inválido (%s) vira "não encontrado" sem chamar a TMDB (CA-08)',
    async (id) => {
      const fetchMock = mockTmdbResponse(200, details)

      expect(await fetchMovieDetails(id)).toBeNull()
      expect(fetchMock).not.toHaveBeenCalled()
    },
  )

  test('resposta fora do formato vira erro (CA-11)', async () => {
    mockTmdbResponse(200, { results: 'formato inesperado' })

    await expect(fetchTopRatedMovies()).rejects.toThrow('fora do formato')
  })

  test('erro do servidor da TMDB vira erro (CA-11)', async () => {
    mockTmdbResponse(500, {})

    await expect(fetchTrendingMovies()).rejects.toThrow('respondeu 500')
  })

  test('falha de rede vira erro (CA-11)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed')
      }),
    )

    await expect(fetchTrendingMovies()).rejects.toThrow('Falha de rede')
  })

  test('a mensagem de erro nunca contém o token', async () => {
    mockTmdbResponse(401, {})

    const error = await fetchTrendingMovies().catch((e: unknown) => e)

    expect(String(error)).not.toContain(env.TMDB_READ_TOKEN)
  })
})
