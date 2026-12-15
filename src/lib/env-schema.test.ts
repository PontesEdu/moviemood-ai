import { expect, test } from 'vitest'
import { parseEnv } from './env-schema'

const validEnv = {
  TMDB_READ_TOKEN: 'token',
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
}

test('aceita o ambiente quando todas as variáveis estão preenchidas', () => {
  expect(parseEnv(validEnv)).toEqual(validEnv)
})

test('recusa variável ausente e diz o nome dela', () => {
  expect(() => parseEnv({})).toThrow('TMDB_READ_TOKEN')
})

test('recusa variável vazia, como a que vem copiada do .env.example', () => {
  expect(() => parseEnv({ ...validEnv, TMDB_READ_TOKEN: '  ' })).toThrow(
    'TMDB_READ_TOKEN',
  )
})

test('não repassa variáveis que não foram declaradas no schema', () => {
  const env = parseEnv({ ...validEnv, OUTRA_CHAVE: 'segredo' })

  expect(env).not.toHaveProperty('OUTRA_CHAVE')
})

test('recusa DATABASE_URL que não é uma URL de Postgres', () => {
  expect(() =>
    parseEnv({ ...validEnv, DATABASE_URL: 'mysql://localhost/db' }),
  ).toThrow('DATABASE_URL')
})
