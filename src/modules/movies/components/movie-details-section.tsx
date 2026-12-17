import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { movieIdSchema } from '../schemas/movie-id'
import { getMovieDetails } from '../services/movies'
import { MovieDetailsSkeleton, MovieDetailsView } from './movie-details'
import { MoviesErrorBoundary } from './movies-error-boundary'

type Params = Promise<{ id: string }>

/** Detalhes do filme da página /filme/[id], com os estados de carregando, erro e não encontrado. */
export function MovieDetailsSection({ params }: { params: Params }) {
  return (
    <MoviesErrorBoundary
      pageTitle="Detalhes do filme"
      message="Não foi possível carregar este filme agora."
    >
      <Suspense fallback={<MovieDetailsSkeleton />}>
        <MovieDetailsContent params={params} />
      </Suspense>
    </MoviesErrorBoundary>
  )
}

async function MovieDetailsContent({ params }: { params: Params }) {
  const id = movieIdSchema.safeParse((await params).id)
  if (!id.success) notFound()

  const movie = await getMovieDetails(id.data)
  if (!movie) notFound()

  return <MovieDetailsView movie={movie} />
}
