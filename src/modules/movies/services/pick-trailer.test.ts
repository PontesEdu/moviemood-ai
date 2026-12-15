import { expect, test } from 'vitest'
import type { TmdbVideo } from '../schemas/tmdb'
import { pickTrailer } from './pick-trailer'

function video(overrides: Partial<TmdbVideo>): TmdbVideo {
  return {
    key: 'abc',
    site: 'YouTube',
    type: 'Trailer',
    official: true,
    iso_639_1: 'en',
    name: 'Trailer',
    ...overrides,
  }
}

test('prefere o trailer oficial em português', () => {
  const trailer = pickTrailer([
    video({ key: 'en', iso_639_1: 'en' }),
    video({ key: 'pt', iso_639_1: 'pt', name: 'Trailer Dublado' }),
  ])

  expect(trailer).toEqual({ youtubeKey: 'pt', name: 'Trailer Dublado' })
})

test('usa o trailer oficial em inglês quando não há em português', () => {
  expect(pickTrailer([video({ key: 'en' })])?.youtubeKey).toBe('en')
})

test('ignora vídeos que não são trailers oficiais do YouTube', () => {
  const trailer = pickTrailer([
    video({ key: 'teaser', type: 'Teaser' }),
    video({ key: 'fan', official: false }),
    video({ key: 'vimeo', site: 'Vimeo' }),
  ])

  expect(trailer).toBeNull()
})
