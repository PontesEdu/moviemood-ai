import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { type DiscoverFilters, discoverHref } from '../schemas/discover'

type Mood = {
  label: string
  filters: Pick<DiscoverFilters, 'genero' | 'nota'>
}

// Os seis humores do MovieMood antigo, agora com os filtros de /descobrir
// (spec 002, D9). Os IDs de gênero da TMDB são fixos: 35 comédia, 53 thriller,
// 28 ação, 18 drama, 9648 mistério, 10749 romance.
const MOODS: Mood[] = [
  { label: 'Quero rir', filters: { genero: 35 } },
  { label: 'Quero tensão', filters: { genero: 53 } },
  { label: 'Quero adrenalina', filters: { genero: 28 } },
  { label: 'Quero me emocionar', filters: { genero: 18, nota: 7 } },
  { label: 'Quero pensar', filters: { genero: 9648, nota: 7 } },
  { label: 'Quero me apaixonar', filters: { genero: 10749 } },
]

/** Atalhos de humor da home: cada um abre /descobrir já filtrado (CA-10). */
export function MoodShortcuts() {
  return (
    <section className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
      <h2 className="mb-4 text-2xl font-bold tracking-tight">
        Qual é o seu humor hoje?
      </h2>
      <nav aria-label="Atalhos de humor">
        <ul className="flex flex-wrap gap-3">
          {MOODS.map((mood) => (
            <li key={mood.label}>
              <Link
                href={discoverHref(
                  { ...mood.filters, ordem: 'populares', pagina: 1 },
                  1,
                )}
                className={buttonVariants({
                  variant: 'outline',
                  className: 'rounded-full',
                })}
              >
                {mood.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  )
}
