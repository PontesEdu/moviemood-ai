import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { MovieDetails } from '../schemas/movie'
import { Hero } from './hero'

const duna: MovieDetails = {
  id: 438631,
  title: 'Duna',
  overview: 'Paul Atreides...',
  posterPath: '/poster.jpg',
  backdropPath: '/fundo.jpg',
  releaseDate: '2021-10-21',
  year: 2021,
  rating: 7.8,
  isUpcoming: false,
  tagline: null,
  runtime: '2h 35min',
  genres: ['Ficção científica', 'Aventura', 'Drama', 'Ação'],
  cast: [],
  trailer: null,
  similar: [],
  watchProviders: null,
}

test('o destaque mostra título, nota, ano e até 3 gêneros (CA-01)', () => {
  render(<Hero movie={duna} />)

  expect(screen.getByRole('heading', { name: 'Duna' })).toBeDefined()
  expect(screen.getByText('7,8')).toBeDefined()
  expect(screen.getByText('2021')).toBeDefined()
  expect(screen.getByText('Ficção científica · Aventura · Drama')).toBeDefined()
})

test('"Ver detalhes" leva para a página do filme (CA-02)', () => {
  render(<Hero movie={duna} />)

  expect(
    screen.getByRole('link', { name: 'Ver detalhes' }).getAttribute('href'),
  ).toBe('/filme/438631')
})
