import { expect, test } from 'vitest'
import tmdbImageLoader from './tmdb-image-loader'

test.each([
  [80, 'w92'],
  [342, 'w342'],
  [400, 'w500'],
  [1200, 'w1280'],
])('pede à TMDB o menor tamanho que cobre %ipx (%s)', (width, expectedSize) => {
  expect(tmdbImageLoader({ src: '/poster.jpg', width })).toBe(
    `https://image.tmdb.org/t/p/${expectedSize}/poster.jpg`,
  )
})

test('acima do maior tamanho, usa a imagem original', () => {
  expect(tmdbImageLoader({ src: '/fundo.jpg', width: 3840 })).toBe(
    'https://image.tmdb.org/t/p/original/fundo.jpg',
  )
})
