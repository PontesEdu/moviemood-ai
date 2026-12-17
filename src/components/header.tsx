import { Clapperboard, Compass } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import { SearchBox } from '@/modules/movies/components/search-box'

const FOCUS_RING =
  'focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'

export function Header() {
  return (
    <header className="border-b border-border">
      {/* No celular, a busca desce para uma segunda linha, com a largura toda
          (spec 002, CA-16: o texto do campo não fica cortado). */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:h-16 sm:flex-nowrap sm:px-6 sm:py-0">
        <Link
          href="/"
          className={`flex shrink-0 items-center gap-2 rounded-md font-heading text-xl font-bold ${FOCUS_RING}`}
        >
          <Clapperboard aria-hidden className="size-6 text-primary" />
          <span>
            MovieMood <span className="text-primary">AI</span>
          </span>
        </Link>
        <nav aria-label="Principal" className="ml-auto sm:ml-0">
          <Link
            href="/descobrir"
            className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-muted-foreground hover:text-foreground ${FOCUS_RING}`}
          >
            <Compass aria-hidden className="size-4" />
            Descobrir
          </Link>
        </nav>
        <div className="w-full sm:flex sm:flex-1 sm:justify-end">
          {/* O campo lê o termo da URL: o Suspense deixa o resto do cabeçalho
              ser montado no build (docs do Next: useSearchParams, "Prerendering"). */}
          <Suspense fallback={<div className="h-10 w-full max-w-sm" />}>
            <SearchBox />
          </Suspense>
        </div>
      </div>
    </header>
  )
}
