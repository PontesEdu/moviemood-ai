import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Footer } from './footer'

test('o rodapé mostra o logo e o aviso de atribuição da TMDB (CA-14)', () => {
  render(<Footer />)

  expect(screen.getByAltText('The Movie Database (TMDB)')).toBeDefined()
  expect(
    screen.getByText(/usa a API da TMDB, mas não é endossado nem certificado/),
  ).toBeDefined()
})
