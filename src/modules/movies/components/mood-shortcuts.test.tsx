import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { MoodShortcuts } from './mood-shortcuts'

// A tabela da spec 002 (D9): os seis humores do MovieMood antigo.
test.each([
  ['Quero rir', '/descobrir?genero=35'],
  ['Quero tensão', '/descobrir?genero=53'],
  ['Quero adrenalina', '/descobrir?genero=28'],
  ['Quero me emocionar', '/descobrir?genero=18&nota=7'],
  ['Quero pensar', '/descobrir?genero=9648&nota=7'],
  ['Quero me apaixonar', '/descobrir?genero=10749'],
])('"%s" abre /descobrir com os filtros do humor (CA-10)', (label, href) => {
  render(<MoodShortcuts />)

  expect(screen.getByRole('link', { name: label }).getAttribute('href')).toBe(
    href,
  )
})

test('os atalhos ficam numa navegação com nome, para o leitor de tela', () => {
  render(<MoodShortcuts />)

  expect(
    screen.getByRole('navigation', { name: 'Atalhos de humor' }),
  ).toBeDefined()
  expect(screen.getAllByRole('link')).toHaveLength(6)
})
