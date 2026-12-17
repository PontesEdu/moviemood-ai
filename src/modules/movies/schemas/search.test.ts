import { expect, test } from 'vitest'
import { searchParamsSchema } from './search'

test('lê o termo de busca da URL', () => {
  expect(searchParamsSchema.parse({ q: 'duna' })).toEqual({ q: 'duna' })
})

test.each([
  ['sem termo', {}],
  ['termo repetido na URL (?q=a&q=b)', { q: ['a', 'b'] }],
])('%s vira "sem termo", sem erro', (_case, params) => {
  expect(searchParamsSchema.parse(params).q).toBeUndefined()
})
