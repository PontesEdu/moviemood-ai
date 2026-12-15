import { expect, test } from 'vitest'
import { parseEnv } from './env-schema'

test('aceita o ambiente quando todas as variáveis estão preenchidas', () => {
  expect(parseEnv({ TMDB_READ_TOKEN: 'token' })).toEqual({
    TMDB_READ_TOKEN: 'token',
  })
})

test('recusa variável ausente e diz o nome dela', () => {
  expect(() => parseEnv({})).toThrow('TMDB_READ_TOKEN')
})

test('recusa variável vazia, como a que vem copiada do .env.example', () => {
  expect(() => parseEnv({ TMDB_READ_TOKEN: '  ' })).toThrow('TMDB_READ_TOKEN')
})

test('não repassa variáveis que não foram declaradas no schema', () => {
  const env = parseEnv({ TMDB_READ_TOKEN: 'token', OUTRA_CHAVE: 'segredo' })

  expect(env).not.toHaveProperty('OUTRA_CHAVE')
})
