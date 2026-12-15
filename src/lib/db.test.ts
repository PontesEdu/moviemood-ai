import { afterAll, expect, test } from 'vitest'
import { db } from './db'

afterAll(() => db.$disconnect())

test('os testes usam o banco de testes, nunca o de desenvolvimento', async () => {
  const [row] = await db.$queryRaw<{ name: string }[]>`
    SELECT current_database() AS name
  `

  expect(row?.name).toBe('moviemood_test')
})
