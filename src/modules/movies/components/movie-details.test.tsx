import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { MovieDetails } from '../schemas/movie'
import { MovieDetailsView } from './movie-details'

const duna: MovieDetails = {
  id: 438631,
  title: 'Duna',
  overview: 'Paul Atreides, um jovem brilhante...',
  posterPath: '/poster.jpg',
  backdropPath: '/fundo.jpg',
  releaseDate: '2021-10-21',
  year: 2021,
  rating: 7.8,
  isUpcoming: false,
  tagline: 'Além do medo, o destino aguarda.',
  runtime: '2h 35min',
  genres: ['Ficção científica', 'Aventura'],
  cast: [
    {
      id: 1,
      name: 'Timothée Chalamet',
      character: 'Paul Atreides',
      profilePath: '/timothee.jpg',
    },
    { id: 2, name: 'Zendaya', character: null, profilePath: null },
  ],
  trailer: { youtubeKey: '9bCa74WE080', name: 'Trailer oficial' },
  similar: [
    {
      id: 693134,
      title: 'Duna: Parte Dois',
      overview: '',
      posterPath: '/duna2.jpg',
      backdropPath: null,
      releaseDate: '2024-02-29',
      year: 2024,
      rating: 8.1,
      isUpcoming: false,
    },
  ],
  watchProviders: null,
}

test('mostra os dados do filme em português (CA-07)', () => {
  render(<MovieDetailsView movie={duna} />)

  expect(screen.getByRole('heading', { level: 1, name: 'Duna' })).toBeDefined()
  expect(screen.getByText('7,8')).toBeDefined()
  expect(screen.getByText('2021')).toBeDefined()
  expect(screen.getByText('2h 35min')).toBeDefined()
  expect(screen.getByText('Ficção científica · Aventura')).toBeDefined()
  expect(screen.getByText('Além do medo, o destino aguarda.')).toBeDefined()
  expect(screen.getByText('Paul Atreides, um jovem brilhante...')).toBeDefined()
  expect(screen.getByAltText('Pôster de Duna')).toBeDefined()
})

test('mostra elenco, trailer e filmes semelhantes', () => {
  render(<MovieDetailsView movie={duna} />)

  expect(screen.getByText('Timothée Chalamet')).toBeDefined()
  expect(screen.getByText('Paul Atreides')).toBeDefined()
  expect(screen.getByText('Zendaya')).toBeDefined()
  expect(
    screen.getByRole('button', { name: 'Assistir ao trailer de Duna' }),
  ).toBeDefined()
  expect(
    screen.getByRole('link', { name: /Duna: Parte Dois/ }).getAttribute('href'),
  ).toBe('/filme/693134')
})

test('filme sem trailer, elenco ou semelhantes não mostra essas seções', () => {
  render(
    <MovieDetailsView
      movie={{ ...duna, trailer: null, cast: [], similar: [] }}
    />,
  )

  expect(screen.queryByRole('heading', { name: 'Trailer' })).toBeNull()
  expect(screen.queryByRole('heading', { name: 'Elenco principal' })).toBeNull()
  expect(
    screen.queryByRole('heading', { name: 'Filmes semelhantes' }),
  ).toBeNull()
})

test('lançamento futuro mostra a data de estreia no lugar da nota', () => {
  render(
    <MovieDetailsView
      movie={{
        ...duna,
        rating: null,
        isUpcoming: true,
        releaseDate: '2027-03-18',
        year: 2027,
        // Sem semelhantes: os cartões deles também mostram nota.
        similar: [],
      }}
    />,
  )

  expect(screen.getByText('Estreia 18/03/2027')).toBeDefined()
  expect(screen.queryByText('Nota')).toBeNull()
})
