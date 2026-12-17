'use client'

import { Play } from 'lucide-react'
import Image from 'next/image'
import { useLayoutEffect, useRef, useState } from 'react'
import type { Trailer } from '../schemas/movie'

/**
 * Trailer em "fachada" (spec 001, D6): mostra só a imagem do vídeo e um botão.
 * O player do YouTube só é baixado quando a pessoa clica (CA-09), e pelo
 * domínio youtube-nocookie.com, que não grava cookies antes do play (RNF-08).
 */
export function TrailerPlayer({
  trailer,
  movieTitle,
}: {
  trailer: Trailer
  movieTitle: string
}) {
  const [isPlaying, setIsPlaying] = useState(false)
  const player = useRef<HTMLIFrameElement>(null)

  useLayoutEffect(() => {
    if (!isPlaying) return
    // O botão some ao clicar: o foco vai para o player, para quem usa teclado.
    player.current?.focus()

    // Ao sair da página, o Next a esconde (display: none) em vez de desmontá-la,
    // e isso não para o som do vídeo. O React roda esta limpeza ao esconder:
    // voltamos para a capa, o que remove o player.
    // Docs: app/guides/preserving-ui-state ("Effect and media cleanup").
    return () => setIsPlaying(false)
  }, [isPlaying])

  if (isPlaying) {
    return (
      <iframe
        ref={player}
        src={`https://www.youtube-nocookie.com/embed/${trailer.youtubeKey}?autoplay=1`}
        title={`Trailer de ${movieTitle}`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="aspect-video w-full rounded-xl"
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setIsPlaying(true)}
      className="group relative block aspect-video w-full overflow-hidden rounded-xl bg-card focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      {/* Imagem pronta do YouTube: não passa pelo loader de imagens da TMDB. */}
      <Image
        src={`https://i.ytimg.com/vi/${trailer.youtubeKey}/hqdefault.jpg`}
        alt=""
        fill
        unoptimized
        className="object-cover opacity-80 transition-opacity group-hover:opacity-100"
      />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:scale-110">
          <Play aria-hidden className="size-7 fill-current" />
        </span>
      </span>
      <span className="sr-only">Assistir ao trailer de {movieTitle}</span>
    </button>
  )
}
