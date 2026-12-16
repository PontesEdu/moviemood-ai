import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { Movie } from '../schemas/movie'
import { MovieCard } from './movie-card'

function movie(overrides: Partial<Movie> = {}): Movie {
  return {
    id: 438631,
    title: 'Duna',
    overview: 'Paul Atreides...',
    posterPath: '/poster.jpg',
    backdropPath: '/fundo.jpg',
    releaseDate: '2021-10-21',
    year: 2021,
    rating: 7.8,
    isUpcoming: false,
    ...overrides,
  }
}

test('o cartão inteiro é um link para os detalhes do filme (CA-02)', () => {
  render(<MovieCard movie={movie()} />)

  expect(screen.getByRole('link').getAttribute('href')).toBe('/filme/438631')
})

test('o pôster tem alt com o título do filme (CA-12)', () => {
  render(<MovieCard movie={movie()} />)

  expect(screen.getByAltText('Pôster de Duna')).toBeDefined()
})

test('mostra a nota no padrão brasileiro e o ano', () => {
  render(<MovieCard movie={movie()} />)

  expect(screen.getByText('7,8')).toBeDefined()
  expect(screen.getByText('2021')).toBeDefined()
})

test('lançamento futuro mostra a data de estreia no lugar da nota', () => {
  render(
    <MovieCard
      movie={movie({
        rating: null,
        isUpcoming: true,
        releaseDate: '2027-03-01',
        year: 2027,
      })}
    />,
  )

  expect(screen.getByText('Estreia 01/03/2027')).toBeDefined()
})

test('filme sem pôster mostra o título no lugar da imagem', () => {
  render(<MovieCard movie={movie({ posterPath: null })} />)

  expect(screen.queryByRole('img')).toBeNull()
  expect(screen.getAllByText('Duna')).toHaveLength(2)
})
