import { Star } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Skeleton } from '@/components/ui/skeleton'
import type { Movie } from '../schemas/movie'
import { formatRating, formatReleaseDate } from '../services/format'

/** Cartão usado em todas as grades: o cartão inteiro é um link para os detalhes (CA-02). */
export function MovieCard({ movie }: { movie: Movie }) {
  return (
    <Link
      href={`/filme/${movie.id}`}
      className="group flex flex-col gap-2 rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="relative aspect-2/3 overflow-hidden rounded-xl bg-card">
        {movie.posterPath ? (
          <Image
            src={movie.posterPath}
            alt={`Pôster de ${movie.title}`}
            fill
            sizes="(min-width: 1024px) 16vw, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
            {movie.title}
          </div>
        )}
        <MovieBadge movie={movie} />
      </div>
      <div>
        <h3 className="leading-snug font-semibold">{movie.title}</h3>
        {movie.year && (
          <p className="text-sm text-muted-foreground">{movie.year}</p>
        )}
      </div>
    </Link>
  )
}

// Nota no canto do pôster; lançamentos futuros mostram a data de estreia no lugar.
function MovieBadge({ movie }: { movie: Movie }) {
  const badgeClass =
    'absolute top-2 left-2 flex items-center gap-1 rounded-md bg-background/85 px-2 py-1 text-xs font-semibold'

  if (movie.rating !== null) {
    return (
      <p className={badgeClass}>
        <Star aria-hidden className="size-3 fill-primary text-primary" />
        <span className="sr-only">Nota </span>
        {formatRating(movie.rating)}
      </p>
    )
  }
  if (movie.isUpcoming && movie.releaseDate) {
    return (
      <p className={badgeClass}>
        Estreia {formatReleaseDate(movie.releaseDate)}
      </p>
    )
  }
  return null
}

export function MovieCardSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="aspect-2/3 rounded-xl" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/3" />
    </div>
  )
}
