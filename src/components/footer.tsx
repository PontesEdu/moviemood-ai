import Image from 'next/image'

// Atribuição exigida pelos termos de uso da API da TMDB (RNF-11, CA-14).
export function Footer() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:gap-4 sm:px-6">
        <a
          href="https://www.themoviedb.org"
          className="shrink-0 rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Image
            src="/tmdb-logo.svg"
            alt="The Movie Database (TMDB)"
            width={120}
            height={16}
            unoptimized
          />
        </a>
        <p>
          Este produto usa a API da TMDB, mas não é endossado nem certificado
          pela TMDB.
        </p>
      </div>
    </footer>
  )
}
