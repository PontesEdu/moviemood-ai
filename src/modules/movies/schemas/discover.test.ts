import { expect, test } from 'vitest'
import { discoverHref, discoverParamsSchema } from './discover'

test('sem filtros na URL, usa a ordem por popularidade e a página 1', () => {
  expect(discoverParamsSchema.parse({})).toEqual({
    ordem: 'populares',
    pagina: 1,
  })
})

test('lê todos os filtros da URL', () => {
  expect(
    discoverParamsSchema.parse({
      genero: '878',
      decada: '1980',
      duracao: 'ate-120',
      nota: '7',
      ordem: 'bem-avaliados',
      pagina: '3',
    }),
  ).toEqual({
    genero: 878,
    decada: '1980',
    duracao: 'ate-120',
    nota: 7,
    ordem: 'bem-avaliados',
    pagina: 3,
  })
})

test('valores inválidos são ignorados, sem erro (CA-04)', () => {
  expect(
    discoverParamsSchema.parse({
      genero: 'abc',
      decada: '1985',
      duracao: 'longo',
      nota: '99',
      ordem: 'aleatoria',
      pagina: '-1',
    }),
  ).toEqual({ ordem: 'populares', pagina: 1 })
})

test.each(['0', '501', '1.5', '1e2', ' 2'])(
  'página fora de 1 a 500 (%j) volta para a página 1 (CA-07)',
  (pagina) => {
    expect(discoverParamsSchema.parse({ pagina }).pagina).toBe(1)
  },
)

test('a página 500, limite da TMDB, é aceita (CA-07)', () => {
  expect(discoverParamsSchema.parse({ pagina: '500' }).pagina).toBe(500)
})

test('parâmetro repetido na URL (vira lista) é ignorado', () => {
  expect(discoverParamsSchema.parse({ nota: ['6', '7'] }).nota).toBeUndefined()
})

test('o link de outra página mantém todos os filtros (CA-07)', () => {
  const filters = discoverParamsSchema.parse({
    genero: '878',
    decada: '1980',
    duracao: 'ate-120',
    nota: '7',
    ordem: 'bem-avaliados',
  })

  const href = discoverHref(filters, 2)

  expect(href).toBe(
    '/descobrir?genero=878&decada=1980&duracao=ate-120&nota=7&ordem=bem-avaliados&pagina=2',
  )
  const reparsed = discoverParamsSchema.parse(
    Object.fromEntries(new URL(href, 'http://x').searchParams),
  )
  expect(reparsed).toEqual({ ...filters, pagina: 2 })
})

test('o link não leva filtros vazios nem a ordem e a página padrão', () => {
  expect(discoverHref({ ordem: 'populares', pagina: 1 }, 1)).toBe('/descobrir')
})
