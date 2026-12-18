import { expect, test } from 'vitest'
import { parseEnv } from './env-schema'

const validEnv = {
  TMDB_READ_TOKEN: 'token',
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
  BETTER_AUTH_SECRET: 'a'.repeat(32),
  BETTER_AUTH_URL: 'http://localhost:3000',
  GOOGLE_CLIENT_ID: 'google-id',
  GOOGLE_CLIENT_SECRET: 'google-secret',
  GITHUB_CLIENT_ID: 'github-id',
  GITHUB_CLIENT_SECRET: 'github-secret',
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

test('recusa BETTER_AUTH_SECRET com menos de 32 caracteres (exigência da Better Auth)', () => {
  expect(() => parseEnv({ ...validEnv, BETTER_AUTH_SECRET: 'curto' })).toThrow(
    'BETTER_AUTH_SECRET',
  )
})

test('recusa BETTER_AUTH_URL que não é http ou https', () => {
  expect(() =>
    parseEnv({ ...validEnv, BETTER_AUTH_URL: 'localhost:3000' }),
  ).toThrow('BETTER_AUTH_URL')
})

test.each([
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GITHUB_CLIENT_ID',
  'GITHUB_CLIENT_SECRET',
])('recusa %s ausente', (name) => {
  const withoutVariable: Record<string, string> = { ...validEnv }
  delete withoutVariable[name]

  expect(() => parseEnv(withoutVariable)).toThrow(name)
})
