import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Pagination } from './discover-results'

const filters = { genero: 878, ordem: 'populares', pagina: 2 } as const

test('no meio da lista, "Anterior" e "Próxima" mantêm os filtros (CA-07)', () => {
  render(<Pagination filters={filters} page={2} totalPages={5} />)

  expect(
    screen.getByRole('link', { name: 'Anterior' }).getAttribute('href'),
  ).toBe('/descobrir?genero=878')
  expect(
    screen.getByRole('link', { name: 'Próxima' }).getAttribute('href'),
  ).toBe('/descobrir?genero=878&pagina=3')
  expect(screen.getByText('Página 2 de 5')).toBeDefined()
})

test('na primeira página não há "Anterior"', () => {
  render(<Pagination filters={filters} page={1} totalPages={5} />)

  expect(screen.queryByRole('link', { name: 'Anterior' })).toBeNull()
})

test('na última página não há "Próxima" (CA-07)', () => {
  render(<Pagination filters={filters} page={500} totalPages={500} />)

  expect(screen.queryByRole('link', { name: 'Próxima' })).toBeNull()
  expect(screen.getByRole('link', { name: 'Anterior' })).toBeDefined()
})
