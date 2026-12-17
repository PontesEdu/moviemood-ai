import { describe, expect, test } from 'vitest'
import {
  formatRating,
  toBrazilIsoDate,
  formatReleaseDate,
  formatRuntime,
  normalizeSearchQuery,
} from './format'

describe('formatRuntime', () => {
  test.each([
    [155, '2h 35min'],
    [120, '2h'],
    [45, '45min'],
  ])('formata %i minutos como "%s"', (minutes, expected) => {
    expect(formatRuntime(minutes)).toBe(expected)
  })

  test('não mostra duração quando a TMDB não informa', () => {
    expect(formatRuntime(null)).toBeNull()
    expect(formatRuntime(0)).toBeNull()
  })
})

describe('normalizeSearchQuery (CA-05)', () => {
  test('remove espaços extras do termo', () => {
    expect(normalizeSearchQuery('  duna   parte  dois ')).toBe(
      'duna parte dois',
    )
  })

  test('não busca termos com menos de 2 caracteres ou só espaços', () => {
    expect(normalizeSearchQuery('a')).toBeNull()
    expect(normalizeSearchQuery('     ')).toBeNull()
    expect(normalizeSearchQuery(null)).toBeNull()
  })

  test('corta termos com mais de 100 caracteres', () => {
    expect(normalizeSearchQuery('x'.repeat(150))).toHaveLength(100)
  })
})

describe('formatRating', () => {
  test.each([
    [7.8, '7,8'],
    [8, '8'],
  ])('formata a nota %d como "%s"', (rating, expected) => {
    expect(formatRating(rating)).toBe(expected)
  })
})

test('formatReleaseDate mostra a data de estreia no padrão brasileiro', () => {
  expect(formatReleaseDate('2027-03-01')).toBe('01/03/2027')
})

describe('dia de hoje no horário de Brasília', () => {
  test('às 23h30 em Brasília ainda é o mesmo dia (em UTC já seria o seguinte)', () => {
    expect(toBrazilIsoDate(new Date('2026-12-17T23:30:00-03:00'))).toBe(
      '2026-12-17',
    )
  })

  test('meia-noite em Brasília já é o dia seguinte', () => {
    expect(toBrazilIsoDate(new Date('2026-12-18T00:00:00-03:00'))).toBe(
      '2026-12-18',
    )
  })
})
