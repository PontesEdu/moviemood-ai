import { Clapperboard } from 'lucide-react'
import Link from 'next/link'

// A navegação (busca, minha lista) entra junto com as páginas dela (spec 001, PR 3).
export function Header() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md font-heading text-xl font-bold focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Clapperboard aria-hidden className="size-6 text-primary" />
          MovieMood <span className="text-primary">AI</span>
        </Link>
      </div>
    </header>
  )
}
