import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import Home from '@/app/page'

test('a página inicial mostra o nome do produto como título principal', () => {
  render(<Home />)

  const heading = screen.getByRole('heading', { level: 1 })

  expect(heading.textContent).toBe('MovieMood AI')
})
