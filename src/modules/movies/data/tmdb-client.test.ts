import { describe, expect, test, vi } from 'vitest'
import { createTmdbClient, TmdbError } from './tmdb-client'

const movie = {
  id: 438631,
  title: 'Duna',
  overview: 'Paul Atreides...',
  poster_path: '/p.jpg',
  backdrop_path: '/b.jpg',
  release_date: '2021-10-21',
  vote_average: 7.8,
  vote_count: 12000,
  genre_ids: [878],
}

const list = { page: 1, total_pages: 1, total_results: 1, results: [movie] }

const details = {
  ...movie,
  tagline: 'Além do medo, o destino aguarda.',
  runtime: 155,
  genres: [{ id: 878, name: 'Ficção científica' }],
  credits: {
    cast: [
      {
        id: 1,
        name: 'Timothée Chalamet',
        character: 'Paul',
        profile_path: null,
      },
    ],
  },
  videos: {
    results: [
      {
        key: 'yt123',
        site: 'YouTube',
        type: 'Trailer',
        official: true,
        iso_639_1: 'pt',
        name: 'Trailer oficial',
      },
    ],
  },
  similar: { results: [movie] },
}

function fakeTmdb(status: number, body: unknown) {
  return vi.fn<typeof fetch>(async () => Response.json(body, { status }))
}

function client(fetchFn: typeof fetch) {
  return createTmdbClient({
    token: 'token-secreto',
    fetch: fetchFn,
    now: () => new Date('2026-12-15'),
  })
}

describe('cliente da TMDB', () => {
  test('envia o token, o idioma pt-BR e a região BR em toda chamada', async () => {
    const fetchFn = fakeTmdb(200, list)

    await client(fetchFn).trendingThisWeek()

    const [url, init] = fetchFn.mock.calls[0]!
    const { searchParams, pathname } = new URL(String(url))
    expect(pathname).toBe('/3/trending/movie/week')
    expect(searchParams.get('language')).toBe('pt-BR')
    expect(searchParams.get('region')).toBe('BR')
    expect(new Headers(init?.headers).get('Authorization')).toBe(
      'Bearer token-secreto',
    )
  })

  test('busca pelo termo sem incluir conteúdo adulto', async () => {
    const fetchFn = fakeTmdb(200, list)

    const movies = await client(fetchFn).search('duna')

    const { searchParams } = new URL(String(fetchFn.mock.calls[0]![0]))
    expect(searchParams.get('query')).toBe('duna')
    expect(searchParams.get('include_adult')).toBe('false')
    expect(movies[0]?.title).toBe('Duna')
  })

  test('monta os detalhes do filme com elenco, trailer e semelhantes', async () => {
    const result = await client(fakeTmdb(200, details)).movieDetails(438631)

    expect(result).toMatchObject({
      title: 'Duna',
      runtime: '2h 35min',
      genres: ['Ficção científica'],
      cast: [{ name: 'Timothée Chalamet', character: 'Paul' }],
      trailer: { youtubeKey: 'yt123' },
    })
    expect(result?.similar).toHaveLength(1)
  })

  test('filme que não existe na TMDB vira "não encontrado" (CA-08)', async () => {
    const result = await client(fakeTmdb(404, { success: false })).movieDetails(
      999999999,
    )

    expect(result).toBeNull()
  })

  test.each([0, -1, Number.NaN, 1.5])(
    'ID inválido (%s) vira "não encontrado" sem chamar a TMDB (CA-08)',
    async (id) => {
      const fetchFn = fakeTmdb(200, details)

      expect(await client(fetchFn).movieDetails(id)).toBeNull()
      expect(fetchFn).not.toHaveBeenCalled()
    },
  )

  test('resposta fora do formato vira erro controlado (CA-11)', async () => {
    const fetchFn = fakeTmdb(200, { results: 'formato inesperado' })

    await expect(client(fetchFn).topRated()).rejects.toBeInstanceOf(TmdbError)
  })

  test('erro do servidor da TMDB vira erro controlado', async () => {
    await expect(
      client(fakeTmdb(500, {})).trendingThisWeek(),
    ).rejects.toBeInstanceOf(TmdbError)
  })

  test('falha de rede vira erro controlado', async () => {
    const fetchFn = vi.fn<typeof fetch>(async () => {
      throw new TypeError('fetch failed')
    })

    await expect(client(fetchFn).trendingThisWeek()).rejects.toBeInstanceOf(
      TmdbError,
    )
  })

  test('a mensagem de erro nunca contém o token', async () => {
    const error = await client(fakeTmdb(401, {}))
      .trendingThisWeek()
      .catch((e: unknown) => e)

    expect(String(error)).not.toContain('token-secreto')
  })
})
