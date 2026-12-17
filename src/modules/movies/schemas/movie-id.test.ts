import { expect, test } from 'vitest'
import { movieIdSchema } from './movie-id'

test('aceita o ID numérico da URL e o converte para número', () => {
  expect(movieIdSchema.parse('438631')).toBe(438631)
})

test.each(['abc', '-1', '0', '012', '1.5', '1e3', ' 12', '', '12345678901'])(
  'recusa um ID inválido (%j) (CA-08)',
  (id) => {
    expect(movieIdSchema.safeParse(id).success).toBe(false)
  },
)
