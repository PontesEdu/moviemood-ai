import { expect, test } from 'vitest'
import type { TmdbMovie } from '../schemas/tmdb'
import { toMovie } from './to-movie'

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
