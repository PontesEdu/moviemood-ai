import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { DiscoverFiltersForm } from './discover-filters'

// O <Form> do Next usa o roteador; o teste só confere os campos.
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}))

const genres = [
  { id: 28, name: 'Ação' },
  { id: 878, name: 'Ficção científica' },
]

test('os campos aparecem preenchidos com os filtros da URL (CA-03)', () => {
  render(
    <DiscoverFiltersForm
      genres={genres}
      filters={{
        genero: 878,
        decada: '1980',
        duracao: 'ate-120',
        nota: 7,
        ordem: 'bem-avaliados',
        pagina: 3,
      }}
    />,
  )

  expect(screen.getByLabelText<HTMLSelectElement>('Gênero').value).toBe('878')
  expect(screen.getByLabelText<HTMLSelectElement>('Década').value).toBe('1980')
  expect(screen.getByLabelText<HTMLSelectElement>('Duração').value).toBe(
    'ate-120',
  )
  expect(screen.getByLabelText<HTMLSelectElement>('Nota mínima').value).toBe(
    '7',
  )
  expect(screen.getByLabelText<HTMLSelectElement>('Ordenar por').value).toBe(
    'bem-avaliados',
  )
})

test('sem filtros, mostra "todos" e a ordem por popularidade', () => {
  render(
    <DiscoverFiltersForm
      genres={genres}
      filters={{ ordem: 'populares', pagina: 1 }}
    />,
  )

  expect(screen.getByLabelText<HTMLSelectElement>('Gênero').value).toBe('')
  expect(screen.getByLabelText<HTMLSelectElement>('Ordenar por').value).toBe(
    'populares',
  )
})

test('o formulário vai para /descobrir e não leva a página (volta para a 1)', () => {
  render(
    <DiscoverFiltersForm
      genres={genres}
      filters={{ ordem: 'populares', pagina: 4 }}
    />,
  )

  const form = screen.getByRole('button', { name: 'Filtrar' }).closest('form')
  expect(form?.getAttribute('action')).toBe('/descobrir')
  expect(form?.querySelector('[name="pagina"]')).toBeNull()
})

test('sem a lista de gêneros (TMDB fora do ar), o filtro de gênero continua, só com "todos"', () => {
  render(
    <DiscoverFiltersForm
      genres={[]}
      filters={{ ordem: 'populares', pagina: 1 }}
    />,
  )

  const genre = screen.getByLabelText<HTMLSelectElement>('Gênero')
  expect([...genre.options].map((option) => option.text)).toEqual([
    'Todos os gêneros',
  ])
})
