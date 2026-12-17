'use client'

import { catchError, type ErrorInfo } from 'next/error'
import { Button } from '@/components/ui/button'

// Se a TMDB falhar, só a seção afetada mostra o erro; o resto da página
// continua funcionando (spec 001, estado "TMDB fora do ar").
// catchError é o error boundary do Next.js (docs: app/api-reference/functions/catchError).
function MoviesErrorFallback(_props: object, { retry }: ErrorInfo) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-6"
    >
      <p>Não foi possível carregar os filmes agora.</p>
      <Button variant="outline" onClick={() => retry()}>
        Tentar de novo
      </Button>
    </div>
  )
}

export const MoviesErrorBoundary = catchError(MoviesErrorFallback)
