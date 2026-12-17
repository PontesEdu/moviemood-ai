import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'

/** Filme inexistente ou ID inválido na URL (CA-08). */
export default function MovieNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-start gap-4 px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">
        Filme não encontrado
      </h1>
      <p className="text-muted-foreground">
        O endereço pode estar errado, ou o filme não existe mais na TMDB.
      </p>
      <Link href="/" className={buttonVariants({ variant: 'outline' })}>
        Voltar para o início
      </Link>
    </main>
  )
}
