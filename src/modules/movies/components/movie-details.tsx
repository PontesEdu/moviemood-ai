import { Star, UserRound } from 'lucide-react'
import Image from 'next/image'
import { Skeleton } from '@/components/ui/skeleton'
import type { CastMember, MovieDetails } from '../schemas/movie'
import { formatRating, formatReleaseDate } from '../services/format'
import { MovieGrid } from './movie-grid'
import { TrailerPlayer } from './trailer-player'
import { WhereToWatch } from './where-to-watch'

/**
 * Página de detalhes do filme (CA-07). Seções sem dados não aparecem, exceto
 * "Onde assistir": não estar em streaming também é informação (spec 002, D7).
 */
export function MovieDetailsView({ movie }: { movie: MovieDetails }) {
  return (
    <>
      <MovieHeader movie={movie} />

      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 pb-4 sm:px-6">
        <DetailsSection title="Onde assistir">
          <WhereToWatch providers={movie.watchProviders} />
        </DetailsSection>
        {movie.trailer && (
          <DetailsSection title="Trailer">
            <div className="max-w-3xl">
              <TrailerPlayer trailer={movie.trailer} movieTitle={movie.title} />
            </div>
          </DetailsSection>
        )}
        {movie.cast.length > 0 && (
          <DetailsSection title="Elenco principal">
            <CastList cast={movie.cast} />
          </DetailsSection>
        )}
        {movie.similar.length > 0 && (
          <DetailsSection title="Filmes semelhantes">
            <MovieGrid movies={movie.similar} />
          </DetailsSection>
        )}
      </div>
    </>
  )
}

function MovieHeader({ movie }: { movie: MovieDetails }) {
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
        className="absolute inset-0 bg-linear-to-t from-background via-background/90 to-background/50"
      />

      <div className="relative mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:px-6 md:py-16">
        <div className="relative aspect-2/3 w-40 shrink-0 overflow-hidden rounded-xl bg-card md:w-60">
          {movie.posterPath && (
            <Image
              src={movie.posterPath}
              alt={`Pôster de ${movie.title}`}
              fill
              sizes="(min-width: 768px) 240px, 160px"
              loading="eager"
              className="object-cover"
            />
          )}
        </div>

        <div className="flex flex-col gap-4">
          <h1 className="text-4xl leading-none font-bold tracking-tight md:text-5xl">
            {movie.title}
          </h1>

          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            {movie.rating !== null && (
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <Star
                  aria-hidden
                  className="size-4 fill-primary text-primary"
                />
                <span className="sr-only">Nota </span>
                {formatRating(movie.rating)}
              </span>
            )}
            {movie.isUpcoming && movie.releaseDate && (
              <span className="font-semibold text-foreground">
                Estreia {formatReleaseDate(movie.releaseDate)}
              </span>
            )}
            {movie.year && <span>{movie.year}</span>}
            {movie.runtime && <span>{movie.runtime}</span>}
            {movie.genres.length > 0 && <span>{movie.genres.join(' · ')}</span>}
          </p>

          {movie.tagline && (
            <p className="text-lg text-foreground/90 italic">{movie.tagline}</p>
          )}

          {movie.overview && (
            <p className="max-w-2xl leading-relaxed text-muted-foreground">
              {movie.overview}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

function DetailsSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h2 className="mb-6 text-2xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  )
}

function CastList({ cast }: { cast: CastMember[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {cast.map((person) => (
        <li key={person.id} className="flex items-center gap-3">
          <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-card">
            {person.profilePath ? (
              <Image
                src={person.profilePath}
                alt=""
                fill
                sizes="56px"
                className="object-cover"
              />
            ) : (
              <UserRound aria-hidden className="size-6 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0">
            <p className="leading-snug font-semibold">{person.name}</p>
            {person.character && (
              <p className="text-sm text-muted-foreground">
                {person.character}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

export function MovieDetailsSkeleton() {
  return (
    <div
      aria-hidden
      className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:px-6 md:py-16"
    >
      <Skeleton className="aspect-2/3 w-40 shrink-0 rounded-xl md:w-60" />
      <div className="flex w-full flex-col gap-4">
        <Skeleton className="h-12 w-2/3 max-w-md" />
        <Skeleton className="h-4 w-1/2 max-w-sm" />
        <Skeleton className="h-24 w-full max-w-2xl" />
      </div>
    </div>
  )
}
