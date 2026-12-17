import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SearchBox } from './search-box'

// Simula a navegação do Next: o teste verifica para qual URL o campo manda.
const router = { push: vi.fn(), replace: vi.fn() }
let pathname = '/'

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => pathname,
  useSearchParams: () => new URLSearchParams(),
}))

beforeEach(() => {
  vi.useFakeTimers()
  pathname = '/'
})

afterEach(() => {
  vi.useRealTimers()
  vi.clearAllMocks()
})

function type(value: string) {
  fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar filmes' }), {
    target: { value },
  })
}

test('busca uma vez só, 300 ms depois da última tecla (CA-03)', () => {
  render(<SearchBox />)

  type('du')
  vi.advanceTimersByTime(100)
  type('dun')
  vi.advanceTimersByTime(100)
  type('duna')

  vi.advanceTimersByTime(299)
  expect(router.push).not.toHaveBeenCalled()

  vi.advanceTimersByTime(1)
  expect(router.push).toHaveBeenCalledOnce()
  expect(router.push).toHaveBeenCalledWith('/busca?q=duna')
})

test('na página de busca, troca a URL sem criar uma entrada no histórico', () => {
  pathname = '/busca'
  render(<SearchBox />)

  type('duna')
  vi.advanceTimersByTime(300)

  expect(router.replace).toHaveBeenCalledWith('/busca?q=duna')
  expect(router.push).not.toHaveBeenCalled()
})

test.each(['', 'd'])(
  'na página de busca, apagar o termo (%j) tira os resultados antigos',
  (value) => {
    pathname = '/busca'
    render(<SearchBox />)

    // Digita algo antes: mudar de '' para '' não dispara o onChange.
    type('duna')
    type(value)
    vi.advanceTimersByTime(300)

    expect(router.replace).toHaveBeenCalledOnce()
    expect(router.replace).toHaveBeenCalledWith('/busca')
    expect(router.push).not.toHaveBeenCalled()
  },
)

test.each(['d', '   '])(
  'termo curto ou só com espaços (%j) não dispara busca (CA-05)',
  (value) => {
    render(<SearchBox />)

    type(value)
    vi.advanceTimersByTime(300)

    expect(router.push).not.toHaveBeenCalled()
    expect(router.replace).not.toHaveBeenCalled()
  },
)

test('apertar Enter cancela a busca pendente (não busca duas vezes)', () => {
  render(<SearchBox />)

  type('duna')
  fireEvent.submit(screen.getByRole('search'))
  vi.advanceTimersByTime(300)

  expect(router.push).not.toHaveBeenCalled()
})

test('o termo vai para a URL sem espaços sobrando', () => {
  render(<SearchBox />)

  type('  o   poderoso chefão ')
  vi.advanceTimersByTime(300)

  expect(router.push).toHaveBeenCalledWith('/busca?q=o+poderoso+chef%C3%A3o')
})
