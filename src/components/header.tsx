import { Clapperboard } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import { SearchBox } from '@/modules/movies/components/search-box'

export function Header() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-md font-heading text-xl font-bold focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Clapperboard aria-hidden className="size-6 text-primary" />
          <span>
            MovieMood <span className="text-primary">AI</span>
          </span>
        </Link>
        <div className="flex flex-1 justify-end">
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
