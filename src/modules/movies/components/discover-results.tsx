import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import { buttonVariants } from '@/components/ui/button'
import {
  type DiscoverFilters,
  discoverHref,
  discoverParamsSchema,
} from '../schemas/discover'
import { discoverMovies } from '../services/movies'
import { MovieGrid, MovieGridSkeleton } from './movie-grid'
import { MoviesErrorBoundary } from './movies-error-boundary'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const MOVIES_PER_PAGE = 20

/** Resultados de /descobrir, com os estados de carregando, vazio e erro. */
export function DiscoverResultsSection({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  return (
    <MoviesErrorBoundary>
      <Suspense fallback={<MovieGridSkeleton count={MOVIES_PER_PAGE} />}>
        <DiscoverResults searchParams={searchParams} />
      </Suspense>
    </MoviesErrorBoundary>
  )
}

async function DiscoverResults({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const filters = discoverParamsSchema.parse(await searchParams)
  const { movies, page, totalPages } = await discoverMovies(filters)

  // Link com uma página que não existe para esses filtros (ex.: ?pagina=400
  // quando há 3 páginas). Sem nenhum resultado, a TMDB informa 1 página, então
  // a página 1 vazia cai no "Nenhum filme" abaixo.
  if (movies.length === 0 && page > totalPages) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p role="status" className="text-muted-foreground">
          Esta página não existe para esses filtros.
        </p>
        <Link
          href={discoverHref(filters, 1)}
          className={buttonVariants({ variant: 'outline' })}
        >
          Ir para a primeira página
        </Link>
      </div>
    )
  }

  if (movies.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p role="status" className="text-muted-foreground">
          Nenhum filme com esses filtros.
        </p>
        <Link
          href="/descobrir"
          className={buttonVariants({ variant: 'outline' })}
        >
          Limpar filtros
        </Link>
      </div>
    )
  }

  return (
    <>
      <MovieGrid movies={movies} />
      <Pagination filters={filters} page={page} totalPages={totalPages} />
    </>
  )
}

/** "Anterior" e "Próxima", mantendo os filtros (CA-07). */
export function Pagination({
  filters,
  page,
  totalPages,
}: {
  filters: DiscoverFilters
  page: number
  totalPages: number
}) {
  return (
    <nav
      aria-label="Paginação"
      className="mt-10 flex items-center justify-between gap-4"
    >
      {page > 1 ? (
        <Link
          href={discoverHref(filters, page - 1)}
          className={buttonVariants({ variant: 'outline' })}
        >
          <ArrowLeft aria-hidden />
          Anterior
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-muted-foreground">
        Página {page} de {totalPages}
      </p>
      {page < totalPages ? (
        <Link
          href={discoverHref(filters, page + 1)}
          className={buttonVariants({ variant: 'outline' })}
        >
          Próxima
          <ArrowRight aria-hidden />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
