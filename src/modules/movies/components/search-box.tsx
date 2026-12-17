'use client'

import { Search } from 'lucide-react'
import Form from 'next/form'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { MAX_QUERY_LENGTH, normalizeSearchQuery } from '../services/format'

const SEARCH_DELAY_MS = 300

/**
 * Campo de busca do cabeçalho (spec 001, D4).
 * - Enter envia o formulário para /busca?q=... (funciona até sem JavaScript).
 * - Enquanto digita, a URL é atualizada 300 ms depois da última tecla (CA-03),
 *   e só para termos válidos (CA-05). Na página de busca, apagar o termo
 *   (inclusive pelo X do campo) tira os resultados antigos.
 */
export function SearchBox() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function handleChange(value: string) {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const query = normalizeSearchQuery(value)
      const url = query
        ? `/busca?${new URLSearchParams({ q: query })}`
        : '/busca'

      // Na página de busca, troca a URL sem encher o histórico do navegador.
      // Termo apagado ou curto volta para /busca sem resultados.
      if (pathname === '/busca') router.replace(url)
      else if (query) router.push(url)
    }, SEARCH_DELAY_MS)
  }

  return (
    <Form
      action="/busca"
      role="search"
      // Enter já navega: cancela a busca pendente para não buscar duas vezes.
      onSubmit={() => clearTimeout(timer.current)}
      className="relative w-full max-w-sm"
    >
      <label htmlFor="busca" className="sr-only">
        Buscar filmes
      </label>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        id="busca"
        name="q"
        type="search"
        placeholder="Buscar filmes"
        maxLength={MAX_QUERY_LENGTH}
        autoComplete="off"
        defaultValue={searchParams.get('q') ?? ''}
        onChange={(event) => handleChange(event.target.value)}
        className="h-10 pl-9"
      />
    </Form>
  )
}
