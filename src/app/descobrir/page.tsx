import type { Metadata } from 'next'
import { DiscoverFiltersSection } from '@/modules/movies/components/discover-filters'
import { DiscoverResultsSection } from '@/modules/movies/components/discover-results'

export const metadata: Metadata = {
  title: 'Descobrir | MovieMood AI',
}

export default function DiscoverPage({
  searchParams,
}: PageProps<'/descobrir'>) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">
        Descobrir filmes
      </h1>
      <DiscoverFiltersSection searchParams={searchParams} />
      <DiscoverResultsSection searchParams={searchParams} />
    </main>
  )
}
