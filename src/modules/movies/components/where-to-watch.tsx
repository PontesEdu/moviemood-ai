import { ExternalLink } from 'lucide-react'
import Image from 'next/image'
import { useId } from 'react'
import type { WatchProvider, WatchProviders } from '../schemas/movie'

const GROUPS = [
  { key: 'subscription', label: 'Assinatura' },
  { key: 'free', label: 'Grátis' },
  { key: 'rent', label: 'Alugar' },
  { key: 'buy', label: 'Comprar' },
] as const

/** Conteúdo de "Onde assistir" no Brasil (spec 002, CA-11 a CA-14). */
export function WhereToWatch({
  providers,
}: {
  providers: WatchProviders | null
}) {
  return providers ? (
    <div className="flex flex-col gap-6">
      {GROUPS.map(
        ({ key, label }) =>
          providers[key].length > 0 && (
            <ProviderGroup key={key} label={label} providers={providers[key]} />
          ),
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        {/* A API não tem link direto para o serviço: a TMDB pede que se use
            a página dela, que tem todas as opções (D6). */}
        {providers.link && (
          <a
            href={providers.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-sm font-medium text-primary hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Ver todas as opções na TMDB
            <ExternalLink aria-hidden className="size-4" />
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        )}
        {/* Exigência da TMDB para usar estes dados (CA-13). */}
        <p className="text-muted-foreground">Dados de JustWatch</p>
      </div>
    </div>
  ) : (
    <p className="text-muted-foreground">
      Este filme não está disponível em streaming no Brasil no momento.
    </p>
  )
}

function ProviderGroup({
  label,
  providers,
}: {
  label: string
  providers: WatchProvider[]
}) {
  const headingId = useId()

  return (
    <div>
      <h3
        id={headingId}
        className="mb-3 text-sm font-semibold text-muted-foreground"
      >
        {label}
      </h3>
      <ul aria-labelledby={headingId} className="flex flex-wrap gap-3">
        {providers.map((provider) => (
          <li
            key={provider.id}
            className="flex items-center gap-2 rounded-xl border border-border bg-card py-2 pr-4 pl-2"
          >
            <div className="relative size-9 shrink-0 overflow-hidden rounded-lg bg-muted">
              {provider.logoPath && (
                // O nome aparece ao lado: o logo é decorativo (alt vazio),
                // para o leitor de tela não ler o nome duas vezes.
                <Image
                  src={provider.logoPath}
                  alt=""
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              )}
            </div>
            <span className="text-sm font-medium">{provider.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
