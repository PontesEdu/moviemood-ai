import { buttonVariants } from '@/components/ui/button'

export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center px-6 text-center">
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid" />

      <p className="mb-4 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
        Em construção
      </p>
      <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
        MovieMood AI
      </h1>
      <p className="mt-4 max-w-md text-lg text-muted-foreground">
        Encontre o filme certo para o seu momento e entenda o seu gosto.
      </p>
      <a
        href="https://github.com/PontesEdu/moviemood-ai"
        className={buttonVariants({ size: 'lg', className: 'mt-8 px-4' })}
      >
        Acompanhar no GitHub
      </a>
    </main>
  )
}
