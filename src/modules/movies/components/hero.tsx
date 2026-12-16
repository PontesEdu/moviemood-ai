import { ArrowRight, Star } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { MovieDetails } from '../schemas/movie'
import { formatRating } from '../services/format'

/** Destaque da home: o filme mais em alta da semana. */
export function Hero({ movie }: { movie: MovieDetails }) {
  return (
    <section className="relative overflow-hidden">
      {movie.backdropPath && (
        <Image
          src={movie.backdropPath}
          alt=""
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="object-cover object-[center_20%]"
        />
      )}
      {/* Escurece o fundo para o texto ter contraste (RNF-06). */}
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-background via-background/85 to-background/30 md:bg-linear-to-r"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-background to-transparent to-40%"
      />

      <div className="relative mx-auto flex max-w-6xl flex-col gap-4 px-4 py-16 sm:px-6 md:py-24">
        <p className="text-sm font-semibold tracking-widest text-primary uppercase">
          Destaque da semana
        </p>
        <h2 className="max-w-2xl text-4xl leading-none font-bold tracking-tight md:text-6xl">
          {movie.title}
        </h2>

        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          {movie.rating !== null && (
            <span className="flex items-center gap-1 font-semibold text-foreground">
              <Star aria-hidden className="size-4 fill-primary text-primary" />
              <span className="sr-only">Nota </span>
              {formatRating(movie.rating)}
            </span>
          )}
          {movie.year && <span>{movie.year}</span>}
          {movie.genres.length > 0 && (
            <span>{movie.genres.slice(0, 3).join(' · ')}</span>
          )}
        </p>

        <p className="line-clamp-3 max-w-xl leading-relaxed text-muted-foreground">
          {movie.overview}
        </p>

        <Link
          href={`/filme/${movie.id}`}
          className={buttonVariants({
            size: 'lg',
            className: 'mt-2 h-11 self-start px-5 text-base',
          })}
        >
          Ver detalhes
          <ArrowRight aria-hidden />
        </Link>
      </div>
    </section>
  )
}

export function HeroSkeleton() {
  return (
    <div aria-hidden className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-4 h-12 w-2/3 max-w-xl" />
      <Skeleton className="mt-4 h-4 w-1/2 max-w-sm" />
      <Skeleton className="mt-4 h-16 w-full max-w-xl" />
    </div>
  )
}
