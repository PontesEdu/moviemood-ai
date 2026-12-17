import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { WatchProviders } from '../schemas/movie'
import { WhereToWatch } from './where-to-watch'

const LINK = 'https://www.themoviedb.org/movie/438631-dune/watch?locale=BR'

const providers: WatchProviders = {
  link: LINK,
  subscription: [
    { id: 1899, name: 'HBO Max', logoPath: '/hbo.jpg' },
    { id: 8, name: 'Netflix', logoPath: null },
  ],
  free: [],
  rent: [{ id: 2, name: 'Apple TV Store', logoPath: '/apple.jpg' }],
  buy: [{ id: 10, name: 'Amazon Video', logoPath: '/amazon.jpg' }],
}

test('mostra os serviços do Brasil por grupo, sem os grupos vazios (CA-11)', () => {
  render(<WhereToWatch providers={providers} />)

  const subscription = screen.getByRole('list', { name: 'Assinatura' })
  expect(within(subscription).getByText('HBO Max')).toBeDefined()
  expect(within(subscription).getByText('Netflix')).toBeDefined()
  expect(
    within(screen.getByRole('list', { name: 'Alugar' })).getByText(
      'Apple TV Store',
    ),
  ).toBeDefined()
  expect(
    within(screen.getByRole('list', { name: 'Comprar' })).getByText(
      'Amazon Video',
    ),
  ).toBeDefined()
  expect(screen.queryByRole('list', { name: 'Grátis' })).toBeNull()
})

test('"Ver todas as opções" abre a página do filme na TMDB em nova aba (CA-12)', () => {
  render(<WhereToWatch providers={providers} />)

  const link = screen.getByRole('link', { name: /Ver todas as opções/ })
  expect(link.getAttribute('href')).toBe(LINK)
  expect(link.getAttribute('target')).toBe('_blank')
  expect(link.getAttribute('rel')).toBe('noopener noreferrer')
})

test('sem link válido, mostra os serviços e o crédito, sem o link', () => {
  render(<WhereToWatch providers={{ ...providers, link: null }} />)

  expect(screen.getByText('HBO Max')).toBeDefined()
  expect(screen.queryByRole('link')).toBeNull()
  expect(screen.getByText('Dados de JustWatch')).toBeDefined()
})

test('mostra o crédito à JustWatch, exigido pela TMDB (CA-13)', () => {
  render(<WhereToWatch providers={providers} />)

  expect(screen.getByText('Dados de JustWatch')).toBeDefined()
})

test('filme sem opções no Brasil mostra a mensagem, sem link nem crédito (CA-14)', () => {
  render(<WhereToWatch providers={null} />)

  expect(
    screen.getByText(
      'Este filme não está disponível em streaming no Brasil no momento.',
    ),
  ).toBeDefined()
  expect(screen.queryByRole('link')).toBeNull()
  expect(screen.queryByText('Dados de JustWatch')).toBeNull()
})
