import Link from 'next/link'
import { Suspense } from 'react'
import { buttonVariants } from '@/components/ui/button'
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
      <div className="flex flex-col items-start gap-4">
        <p className="text-muted-foreground">
          Digite pelo menos 2 letras para buscar um filme pelo título.
        </p>
        <BackToHomeLink />
      </div>
    )
  }

  const movies = await searchMovies(query)

  if (movies.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4">
        {/* role="status": o leitor de tela anuncia o resultado de cada busca. */}
        <p role="status" className="text-muted-foreground">
          {`Nenhum filme encontrado para "${query}". Confira a grafia ou tente outro título.`}
        </p>
        <BackToHomeLink />
      </div>
    )
  }

  return (
    <>
      <p role="status" className="mb-6 text-muted-foreground">
        {`Resultados para "${query}"`}
      </p>
      <MovieGrid movies={movies} />
    </>
  )
}

function BackToHomeLink() {
  return (
    <Link href="/" className={buttonVariants({ variant: 'outline' })}>
      Voltar para o início
    </Link>
  )
}
