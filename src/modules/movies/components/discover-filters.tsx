import Form from 'next/form'
import { Suspense } from 'react'
import { Button } from '@/components/ui/button'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DECADES,
  type DiscoverFilters,
  discoverHref,
  discoverParamsSchema,
  MIN_RATINGS,
  RUNTIMES,
  SORT_ORDERS,
} from '../schemas/discover'
import type { Genre } from '../schemas/movie'
import { getGenres } from '../services/movies'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const DECADE_LABELS: Record<(typeof DECADES)[number], string> = {
  '2020': 'Anos 2020',
  '2010': 'Anos 2010',
  '2000': 'Anos 2000',
  '1990': 'Anos 90',
  '1980': 'Anos 80',
  '1970': 'Anos 70',
  '1960': 'Anos 60',
  '1950': 'Anos 50',
  'antes-1950': 'Antes de 1950',
}

const RUNTIME_LABELS: Record<(typeof RUNTIMES)[number], string> = {
  'ate-90': 'Até 1h30',
  'ate-120': 'Até 2h',
  'mais-120': 'Mais de 2h',
}

const SORT_LABELS: Record<(typeof SORT_ORDERS)[number], string> = {
  populares: 'Mais populares',
  'bem-avaliados': 'Mais bem avaliados',
  recentes: 'Mais recentes',
  antigos: 'Mais antigos',
}

/** Filtros de /descobrir, preenchidos a partir da URL (CA-03), com o estado de carregando. */
export function DiscoverFiltersSection({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  return (
    <Suspense fallback={<DiscoverFiltersSkeleton />}>
      <DiscoverFilters searchParams={searchParams} />
    </Suspense>
  )
}

async function DiscoverFilters({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const filters = discoverParamsSchema.parse(await searchParams)
  // Sem a lista de gêneros (TMDB fora do ar), os filtros continuam na tela,
  // só com "Todos os gêneros" (spec 002, estado "TMDB fora do ar").
  const genres = await getGenres().catch(() => [])

  // A key recria o formulário a cada mudança de URL (ex.: "Limpar filtros",
  // "Próxima"): sem ela, os campos guardariam valores que não estão na URL.
  return (
    <DiscoverFiltersForm
      key={discoverHref(filters, filters.pagina)}
      genres={genres}
      filters={filters}
    />
  )
}

/**
 * Formulário GET (D1): o botão "Filtrar" navega para /descobrir?genero=...
 * sem nenhum código de cliente (CA-09). Mudar um filtro volta para a página 1.
 */
export function DiscoverFiltersForm({
  genres,
  filters,
}: {
  genres: Genre[]
  filters: DiscoverFilters
}) {
  return (
    <Form
      action="/descobrir"
      className="mb-8 grid grid-cols-2 items-end gap-4 md:grid-cols-3 lg:grid-cols-6"
    >
      <FilterField id="genero" label="Gênero">
        <NativeSelect
          id="genero"
          name="genero"
          defaultValue={filters.genero ?? ''}
          className="w-full"
        >
          <NativeSelectOption value="">Todos os gêneros</NativeSelectOption>
          {genres.map((genre) => (
            <NativeSelectOption key={genre.id} value={genre.id}>
              {genre.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FilterField>

      <FilterField id="decada" label="Década">
        <NativeSelect
          id="decada"
          name="decada"
          defaultValue={filters.decada ?? ''}
          className="w-full"
        >
          <NativeSelectOption value="">Todas</NativeSelectOption>
          {DECADES.map((decade) => (
            <NativeSelectOption key={decade} value={decade}>
              {DECADE_LABELS[decade]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FilterField>

      <FilterField id="duracao" label="Duração">
        <NativeSelect
          id="duracao"
          name="duracao"
          defaultValue={filters.duracao ?? ''}
          className="w-full"
        >
          <NativeSelectOption value="">Qualquer</NativeSelectOption>
          {RUNTIMES.map((runtime) => (
            <NativeSelectOption key={runtime} value={runtime}>
              {RUNTIME_LABELS[runtime]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FilterField>

      <FilterField id="nota" label="Nota mínima">
        <NativeSelect
          id="nota"
          name="nota"
          defaultValue={filters.nota ?? ''}
          className="w-full"
        >
          <NativeSelectOption value="">Qualquer</NativeSelectOption>
          {MIN_RATINGS.map((rating) => (
            <NativeSelectOption key={rating} value={rating}>
              {rating}+
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FilterField>

      <FilterField id="ordem" label="Ordenar por">
        <NativeSelect
          id="ordem"
          name="ordem"
          defaultValue={filters.ordem}
          className="w-full"
        >
          {SORT_ORDERS.map((order) => (
            <NativeSelectOption key={order} value={order}>
              {SORT_LABELS[order]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FilterField>

      <Button type="submit">Filtrar</Button>
    </Form>
  )
}

function FilterField({
  id,
  label,
  children,
}: {
  id: string
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  )
}

function DiscoverFiltersSkeleton() {
  return (
    <div
      aria-hidden
      className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-14" />
      ))}
    </div>
  )
}
