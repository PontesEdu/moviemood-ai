'use client'

import { catchError, type ErrorInfo } from 'next/error'
import { Button } from '@/components/ui/button'

// Se a TMDB falhar, só a seção afetada mostra o erro; o resto da página
// continua funcionando (spec 001, estado "TMDB fora do ar").
// catchError é o error boundary do Next.js (docs: app/api-reference/functions/catchError).
type MoviesErrorProps = {
  /** O padrão serve para as listas de filmes. */
  message?: string
  /** Só quando o erro ocupa a página toda (detalhes): vira o título da página. */
  pageTitle?: string
}

function MoviesErrorFallback(
  {
    message = 'Não foi possível carregar os filmes agora.',
    pageTitle,
  }: MoviesErrorProps,
  { retry }: ErrorInfo,
) {
  const alert = (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-6"
    >
      <p>{message}</p>
      <Button variant="outline" onClick={() => retry()}>
        Tentar de novo
      </Button>
    </div>
  )

  if (!pageTitle) return alert

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">{pageTitle}</h1>
      {alert}
    </div>
  )
}

export const MoviesErrorBoundary = catchError(MoviesErrorFallback)
