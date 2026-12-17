import { expect, test } from 'vitest'
import type { TmdbMovie } from '../schemas/tmdb'
import { toMovie, toMovieDetails } from './to-movie'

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
