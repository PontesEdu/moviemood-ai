'use client'

import type { ImageLoaderProps } from 'next/image'

// Loader de todas as <Image> do app (next.config.ts, images.loaderFile).
// Recebe o caminho da TMDB (ex.: "/abc.jpg") e escolhe o menor tamanho pronto
// da TMDB que cobre a largura pedida pelo navegador (spec 001, D3).
// Imagens locais (ex.: o logo da TMDB) usam a prop `unoptimized` e não passam por aqui.

const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p'
const TMDB_WIDTHS = [92, 154, 185, 342, 500, 780, 1280]

export default function tmdbImageLoader({ src, width }: ImageLoaderProps) {
  const size = TMDB_WIDTHS.find((tmdbWidth) => tmdbWidth >= width)
  return `${TMDB_IMAGE_BASE_URL}/${size ? `w${size}` : 'original'}${src}`
}
