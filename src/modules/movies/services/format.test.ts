import { describe, expect, test } from 'vitest'
import { formatRuntime, normalizeSearchQuery } from './format'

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
