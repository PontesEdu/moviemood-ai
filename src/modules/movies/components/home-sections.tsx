import { Suspense } from 'react'
import {
  getMovieDetails,
  getTopRatedMovies,
  getTrendingMovies,
} from '../services/movies'
import { Hero, HeroSkeleton } from './hero'
import { MovieGrid, MovieGridSkeleton } from './movie-grid'
import { MoviesErrorBoundary } from './movies-error-boundary'

// Seções da home. Cada uma carrega os próprios dados (Server Component),
// mostra um esqueleto enquanto carrega e trata o próprio erro.

const MAX_MOVIES_PER_LIST = 12

export function FeaturedMovieSection() {
  return (
    <MoviesErrorBoundary>
      <Suspense fallback={<HeroSkeleton />}>
        <FeaturedMovie />
      </Suspense>
    </MoviesErrorBoundary>
  )
}

export function TrendingMoviesSection() {
  return (
    <MovieListSection title="Em alta esta semana">
      <TrendingMovies />
    </MovieListSection>
  )
}

export function TopRatedMoviesSection() {
  return (
    <MovieListSection title="Mais bem avaliados">
      <TopRatedMovies />
    </MovieListSection>
  )
}

function MovieListSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
      <h2 className="mb-6 text-2xl font-bold tracking-tight">{title}</h2>
      <MoviesErrorBoundary>
        <Suspense fallback={<MovieGridSkeleton />}>{children}</Suspense>
      </MoviesErrorBoundary>
    </section>
  )
}

// O destaque é o filme mais em alta que tem imagem de fundo. Os detalhes
// trazem os gêneros e o fundo, que a lista de tendências não traz por nome.
async function FeaturedMovie() {
  const movies = await getTrendingMovies()
  const featured = movies.find((movie) => movie.backdropPath)
  if (!featured) return null

  const details = await getMovieDetails(featured.id)
  return details ? <Hero movie={details} /> : null
}

async function TrendingMovies() {
  const movies = await getTrendingMovies()
  return <MovieGrid movies={movies.slice(0, MAX_MOVIES_PER_LIST)} />
}

async function TopRatedMovies() {
  const movies = await getTopRatedMovies()
  return <MovieGrid movies={movies.slice(0, MAX_MOVIES_PER_LIST)} />
}
