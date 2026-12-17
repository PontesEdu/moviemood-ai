import type { Metadata } from 'next'
import { MovieDetailsSection } from '@/modules/movies/components/movie-details-section'
import { movieIdSchema } from '@/modules/movies/schemas/movie-id'
import { getMovieDetails } from '@/modules/movies/services/movies'

const NOT_FOUND_TITLE = 'Filme não encontrado | MovieMood AI'

export async function generateMetadata({
  params,
}: PageProps<'/filme/[id]'>): Promise<Metadata> {
  const id = movieIdSchema.safeParse((await params).id)
  if (!id.success) return { title: NOT_FOUND_TITLE }

  try {
    const movie = await getMovieDetails(id.data)
    return { title: movie ? `${movie.title} | MovieMood AI` : NOT_FOUND_TITLE }
  } catch {
    // Se a TMDB falhar, a página mostra o erro; o título não deve derrubá-la.
    return { title: 'MovieMood AI' }
  }
}

export default function MoviePage({ params }: PageProps<'/filme/[id]'>) {
  return (
    <main className="flex-1">
      <MovieDetailsSection params={params} />
    </main>
  )
}
