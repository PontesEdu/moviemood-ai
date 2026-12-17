import { expect, test } from 'vitest'
import type { DiscoverFilters } from '../schemas/discover'
import { toTmdbDiscoverParams } from './discover-params'

const today = new Date('2026-12-17T12:00:00Z')
const noFilters: DiscoverFilters = { ordem: 'populares', pagina: 1 }

test('sem filtros: populares, só filmes lançados e com o piso de votos', () => {
  expect(toTmdbDiscoverParams(noFilters, today)).toEqual({
    sort_by: 'popularity.desc',
    page: '1',
    include_adult: 'false',
    'vote_count.gte': '50',
    'primary_release_date.lte': '2026-12-17',
  })
})

test('combina todos os filtros (CA-02)', () => {
  const params = toTmdbDiscoverParams(
    {
      genero: 878,
      decada: '1980',
      duracao: 'ate-120',
      nota: 7,
      ordem: 'bem-avaliados',
      pagina: 2,
    },
    today,
  )

  expect(params).toMatchObject({
    with_genres: '878',
    'primary_release_date.gte': '1980-01-01',
    'primary_release_date.lte': '1989-12-31',
    'with_runtime.lte': '120',
    'vote_average.gte': '7',
    sort_by: 'vote_average.desc',
    page: '2',
  })
})

test('o piso de 50 votos continua com nota mínima e ordem por nota (CA-05)', () => {
  const params = toTmdbDiscoverParams(
    { ...noFilters, ordem: 'bem-avaliados', nota: 8 },
    today,
  )

  expect(params['vote_count.gte']).toBe('50')
})

test('"mais recentes" não mostra filmes que ainda não estrearam (CA-06)', () => {
  const params = toTmdbDiscoverParams(
    { ...noFilters, ordem: 'recentes' },
    today,
  )

  expect(params.sort_by).toBe('primary_release_date.desc')
  expect(params['primary_release_date.lte']).toBe('2026-12-17')
})

test('a década atual termina hoje, não no fim da década (CA-06)', () => {
  const params = toTmdbDiscoverParams({ ...noFilters, decada: '2020' }, today)

  expect(params['primary_release_date.gte']).toBe('2020-01-01')
  expect(params['primary_release_date.lte']).toBe('2026-12-17')
})

test('"antes de 1950" não tem data inicial', () => {
  const params = toTmdbDiscoverParams(
    { ...noFilters, decada: 'antes-1950' },
    today,
  )

  expect(params['primary_release_date.gte']).toBeUndefined()
  expect(params['primary_release_date.lte']).toBe('1949-12-31')
})

test.each([
  ['ate-90', { 'with_runtime.lte': '90' }],
  ['ate-120', { 'with_runtime.lte': '120' }],
  ['mais-120', { 'with_runtime.gte': '121' }],
] as const)(
  'duração %s: "até 2h" inclui 120 min, "mais de 2h" começa em 121',
  (duracao, expected) => {
    expect(
      toTmdbDiscoverParams({ ...noFilters, duracao }, today),
    ).toMatchObject(expected)
  },
)

test('"mais antigos" ordena pela data de estreia, do mais antigo', () => {
  expect(
    toTmdbDiscoverParams({ ...noFilters, ordem: 'antigos' }, today).sort_by,
  ).toBe('primary_release_date.asc')
})

test('às 23h30 em Brasília, "hoje" ainda é o dia de Brasília (CA-06)', () => {
  const lateNight = new Date('2026-12-17T23:30:00-03:00')

  expect(
    toTmdbDiscoverParams(noFilters, lateNight)['primary_release_date.lte'],
  ).toBe('2026-12-17')
})
