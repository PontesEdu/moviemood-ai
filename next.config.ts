import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Imagens da TMDB: a própria TMDB serve vários tamanhos (spec 001, D3).
  // Sem o otimizador de imagens da Vercel (ADR-0003).
  images: {
    loader: 'custom',
    loaderFile: './src/lib/tmdb-image-loader.ts',
  },
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
