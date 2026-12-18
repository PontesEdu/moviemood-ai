import { afterAll, beforeEach, expect, test, vi } from 'vitest'
import { db } from '@/lib/db'
import { testAuth } from '../data/test-auth'
import { getSession, requireSession } from './session'

// Os cabeçalhos da requisição (com o cookie) e o redirect vêm do Next.
// O teste controla os dois; a sessão em si é real, no Postgres de testes.
let requestHeaders = new Headers()
vi.mock('next/headers', () => ({ headers: async () => requestHeaders }))
vi.mock('next/navigation', () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`)
  },
}))

const test_ = (await testAuth.$context).test

async function createLoggedInUser(email: string) {
  const user = await test_.saveUser(test_.createUser({ email, name: email }))
  const { headers } = await test_.login({ userId: user.id })
  return { user, headers }
}

beforeEach(async () => {
  requestHeaders = new Headers()
  await db.user.deleteMany()
})

afterAll(() => db.$disconnect())

test('sem cookie de sessão, não há sessão', async () => {
  expect(await getSession()).toBeNull()
})

test('com o cookie de uma sessão, devolve o usuário dela', async () => {
  const { user, headers } = await createLoggedInUser('ana@exemplo.com')
  requestHeaders = headers

  const session = await getSession()

  expect(session?.user.id).toBe(user.id)
  expect(session?.user.email).toBe('ana@exemplo.com')
})

test('cada cookie devolve só o próprio usuário, nunca o de outra pessoa', async () => {
  const ana = await createLoggedInUser('ana@exemplo.com')
  const bia = await createLoggedInUser('bia@exemplo.com')

  requestHeaders = bia.headers
  expect((await getSession())?.user.id).toBe(bia.user.id)

  requestHeaders = ana.headers
  expect((await getSession())?.user.id).toBe(ana.user.id)
})

test('um cookie inventado não vale como sessão', async () => {
  requestHeaders = new Headers({
    cookie: 'better-auth.session_token=inventado.assinatura-falsa',
  })

  expect(await getSession()).toBeNull()
})

test('sem sessão, requireSession leva para /entrar guardando a página de volta', async () => {
  await expect(requireSession('/conta')).rejects.toThrow(
    'REDIRECT:/entrar?voltar=%2Fconta',
  )
})

test('com sessão, requireSession devolve a sessão sem redirecionar', async () => {
  const { user, headers } = await createLoggedInUser('ana@exemplo.com')
  requestHeaders = headers

  const session = await requireSession('/conta')

  expect(session.user.id).toBe(user.id)
})
