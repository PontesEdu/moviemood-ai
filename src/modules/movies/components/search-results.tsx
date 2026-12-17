import { Suspense } from 'react'
import { searchParamsSchema } from '../schemas/search'
import { normalizeSearchQuery } from '../services/format'
import { searchMovies } from '../services/movies'
import { MovieGrid, MovieGridSkeleton } from './movie-grid'
import { MoviesErrorBoundary } from './movies-error-boundary'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

/** Resultados da página /busca, com os estados de carregando e de erro. */
export function SearchResultsSection({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  return (
    <MoviesErrorBoundary>
      <Suspense fallback={<MovieGridSkeleton />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </MoviesErrorBoundary>
  )
}

async function SearchResults({ searchParams }: { searchParams: SearchParams }) {
  const { q } = searchParamsSchema.parse(await searchParams)
  const query = normalizeSearchQuery(q)

  if (!query) {
    return (
      <p className="text-muted-foreground">
        Digite pelo menos 2 letras para buscar um filme pelo título.
      </p>
    )
  }

  const movies = await searchMovies(query)

  return (
    <>
      {/* role="status": o leitor de tela anuncia o resultado de cada busca. */}
      <p role="status" className="mb-6 text-muted-foreground">
        {movies.length === 0
          ? `Nenhum filme encontrado para "${query}". Confira a grafia ou tente outro título.`
          : `Resultados para "${query}"`}
      </p>
      {movies.length > 0 && <MovieGrid movies={movies} />}
    </>
  )
}
