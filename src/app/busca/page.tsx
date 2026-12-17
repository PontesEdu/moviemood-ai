import type { Metadata } from 'next'
import { SearchResultsSection } from '@/modules/movies/components/search-results'

export const metadata: Metadata = {
  title: 'Busca | MovieMood AI',
}

export default function SearchPage({ searchParams }: PageProps<'/busca'>) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="mb-2 text-3xl font-bold tracking-tight">Buscar filmes</h1>
      <SearchResultsSection searchParams={searchParams} />
    </main>
  )
}
