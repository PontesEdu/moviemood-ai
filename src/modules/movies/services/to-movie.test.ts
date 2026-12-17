import { expect, test } from 'vitest'
import type { TmdbMovie, TmdbMovieDetails } from '../schemas/tmdb'
import { isObscure, toMovie, toMovieDetails } from './to-movie'

const today = new Date('2026-12-15T12:00:00Z')

function tmdbMovie(overrides: Partial<TmdbMovie> = {}): TmdbMovie {
  return {
    id: 1,
    title: 'Duna',
    overview: 'Sinopse',
    poster_path: '/poster.jpg',
    backdrop_path: '/fundo.jpg',
    release_date: '2021-10-21',
    vote_average: 7.8123,
    vote_count: 1000,
    ...overrides,
  }
}

test('converte o filme da TMDB para o formato do app', () => {
  expect(toMovie(tmdbMovie(), today)).toEqual({
    id: 1,
    title: 'Duna',
    overview: 'Sinopse',
    posterPath: '/poster.jpg',
    backdropPath: '/fundo.jpg',
    releaseDate: '2021-10-21',
    year: 2021,
    rating: 7.8,
    isUpcoming: false,
  })
})

test('lançamento futuro não mostra nota', () => {
  const movie = toMovie(tmdbMovie({ release_date: '2027-03-01' }), today)

  expect(movie.isUpcoming).toBe(true)
  expect(movie.rating).toBeNull()
})

test('filme sem votos não mostra nota', () => {
  expect(toMovie(tmdbMovie({ vote_count: 0 }), today).rating).toBeNull()
})

test('filme sem data de estreia fica sem ano', () => {
  const movie = toMovie(tmdbMovie({ release_date: '' }), today)

  expect(movie.releaseDate).toBeNull()
  expect(movie.year).toBeNull()
})

test('monta os detalhes com duração, gêneros, elenco, trailer e semelhantes', () => {
  const details = toMovieDetails(
    {
      ...tmdbMovie(),
      tagline: '  Além do medo, o destino aguarda.  ',
      runtime: 155,
      genres: [{ id: 878, name: 'Ficção científica' }],
      credits: {
        cast: Array.from({ length: 10 }, (_, i) => ({
          id: i,
          name: `Ator ${i}`,
          character: 'Personagem',
          profile_path: null,
        })),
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
      recommendations: {
        results: Array.from({ length: 15 }, () => tmdbMovie()),
      },
      'watch/providers': { results: {} },
    },
    today,
  )

  expect(details).toMatchObject({
    tagline: 'Além do medo, o destino aguarda.',
    runtime: '2h 35min',
    genres: ['Ficção científica'],
    trailer: { youtubeKey: 'yt123' },
  })
  expect(details.cast).toHaveLength(8)
  expect(details.similar).toHaveLength(12)
})

// "Onde assistir" (spec 002, CA-11 e CA-14): só os dados do Brasil.
function detailsWithProviders(
  providers: TmdbMovieDetails['watch/providers']['results'],
) {
  return toMovieDetails(
    {
      ...tmdbMovie(),
      tagline: null,
      runtime: 155,
      genres: [],
      credits: { cast: [] },
      videos: { results: [] },
      recommendations: { results: [] },
      'watch/providers': { results: providers },
    },
    today,
  )
}

function provider(id: number, name: string, display_priority: number) {
  return {
    provider_id: id,
    provider_name: name,
    logo_path: `/${id}.jpg`,
    display_priority,
  }
}

test('agrupa onde assistir no Brasil, na ordem de destaque da TMDB (CA-11)', () => {
  const { watchProviders } = detailsWithProviders({
    BR: {
      link: 'https://www.themoviedb.org/movie/438631-dune/watch?locale=BR',
      flatrate: [provider(1899, 'HBO Max', 5), provider(8, 'Netflix', 1)],
      rent: [provider(2, 'Apple TV Store', 3)],
      buy: [provider(10, 'Amazon Video', 7)],
    },
  })

  expect(watchProviders).toEqual({
    link: 'https://www.themoviedb.org/movie/438631-dune/watch?locale=BR',
    subscription: [
      { id: 8, name: 'Netflix', logoPath: '/8.jpg' },
      { id: 1899, name: 'HBO Max', logoPath: '/1899.jpg' },
    ],
    free: [],
    rent: [{ id: 2, name: 'Apple TV Store', logoPath: '/2.jpg' }],
    buy: [{ id: 10, name: 'Amazon Video', logoPath: '/10.jpg' }],
  })
})

test('"grátis" junta os gratuitos e os com anúncios, sem repetir serviço', () => {
  const { watchProviders } = detailsWithProviders({
    BR: {
      link: 'https://exemplo',
      free: [provider(546, 'Pluto TV', 2)],
      ads: [provider(546, 'Pluto TV', 2), provider(613, 'Tubi', 1)],
    },
  })

  expect(watchProviders?.free.map((p) => p.name)).toEqual(['Tubi', 'Pluto TV'])
})

test('sem link válido, os serviços continuam e só o link some', () => {
  const { watchProviders } = detailsWithProviders({
    BR: { flatrate: [provider(8, 'Netflix', 1)] },
  })

  expect(watchProviders?.link).toBeNull()
  expect(watchProviders?.subscription.map((p) => p.name)).toEqual(['Netflix'])
})

test.each([
  ['sem dados do Brasil', {}],
  ['Brasil sem nenhum serviço', { BR: { link: 'https://exemplo' } }],
])('%s vira "sem opções no Brasil" (CA-14)', (_, providers) => {
  expect(detailsWithProviders(providers).watchProviders).toBeNull()
})

// Busca sem obscuros (spec 002, CA-15).
test.each([
  {
    caso: 'sem votos e já lançado',
    overrides: { vote_count: 0 },
    obscure: true,
  },
  {
    caso: 'com 1 voto',
    overrides: { vote_count: 1, vote_average: 10 },
    obscure: false,
  },
  {
    caso: 'sem data de estreia e sem votos',
    overrides: { vote_count: 0, release_date: '' },
    obscure: true,
  },
  {
    caso: 'lançamento futuro sem votos',
    overrides: { vote_count: 0, release_date: '2027-03-18' },
    obscure: false,
  },
])('filme $caso: obscuro = $obscure', ({ overrides, obscure }) => {
  expect(isObscure(toMovie(tmdbMovie(overrides), today))).toBe(obscure)
})

test('filme que estreia amanhã ainda é "lançamento futuro" às 23h30 em Brasília', () => {
  const lateNight = new Date('2026-12-17T23:30:00-03:00')

  const movie = toMovie(tmdbMovie({ release_date: '2026-12-18' }), lateNight)

  expect(movie.isUpcoming).toBe(true)
})
