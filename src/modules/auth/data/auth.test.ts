import { isAPIError } from 'better-auth/api'
import { afterAll, beforeEach, describe, expect, test } from 'vitest'
import { db } from '@/lib/db'
import { env } from '@/lib/env'
import { auth } from './auth'
import { testAuth } from './test-auth'

// A configuração da Better Auth do app (spec 003), testada contra o Postgres
// de testes. As sessões são criadas pelo plugin de testes, sem passar pelo Google.

const test_ = (await testAuth.$context).test
// O mesmo endereço que a aplicação usa (no CI ele é outro que o do .env.test).
const BASE_URL = env.BETTER_AUTH_URL

async function createLoggedInUser(email: string) {
  const user = await test_.saveUser(test_.createUser({ email, name: email }))
  const { headers } = await test_.login({ userId: user.id })
  await db.account.create({
    data: {
      id: `conta-${user.id}`,
      accountId: `google-${user.id}`,
      providerId: 'google',
      userId: user.id,
    },
  })
  return { user, headers }
}

function signInRequest(body: Record<string, string>) {
  return new Request(`${BASE_URL}/api/auth/sign-in/social`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: BASE_URL },
    body: JSON.stringify(body),
  })
}

beforeEach(() => db.user.deleteMany())
afterAll(() => db.$disconnect())

describe('cookies e tokens (CA-10)', () => {
  test('o cookie de sessão é httpOnly e SameSite=Lax', async () => {
    const { attributes } = (await auth.$context).authCookies.sessionToken

    expect(attributes.httpOnly).toBe(true)
    expect(attributes.sameSite?.toLowerCase()).toBe('lax')
  })

  test('a configuração pede os tokens do Google e do GitHub criptografados', async () => {
    // A criptografia em si é da Better Auth; o teste garante que a nossa
    // configuração continua pedindo (spec 003, D7).
    const { options } = await auth.$context

    expect(options.account?.encryptOAuthTokens).toBe(true)
  })
})

describe('mesmo e-mail no Google e no GitHub', () => {
  test('a configuração só liga contas com e-mail verificado e nunca e-mails diferentes', async () => {
    const { options } = await auth.$context

    expect(options.account?.accountLinking).toEqual({
      enabled: true,
      trustedProviders: [],
      allowDifferentEmails: false,
    })
  })
})

describe('entrar (CA-01, CA-02, CA-05)', () => {
  test('aceita a página de volta e a de erro, e manda para o Google', async () => {
    const response = await auth.handler(
      signInRequest({
        provider: 'google',
        callbackURL: '/filme/438631',
        errorCallbackURL: '/entrar?erro=1',
      }),
    )
    const { url } = (await response.json()) as { url: string }

    expect(response.status).toBe(200)
    expect(new URL(url).host).toBe('accounts.google.com')
    expect(new URL(url).searchParams.get('redirect_uri')).toBe(
      `${BASE_URL}/api/auth/callback/google`,
    )
  })

  test.each([
    { field: 'callbackURL', url: 'https://site-malicioso.example/roubar' },
    { field: 'callbackURL', url: '//site-malicioso.example' },
    { field: 'callbackURL', url: '/\\site-malicioso.example' },
    { field: 'errorCallbackURL', url: 'https://site-malicioso.example/erro' },
  ])(
    'recusa voltar para outro site pelo $field ($url): proteção contra open redirect',
    async ({ field, url }) => {
      const response = await auth.handler(
        signInRequest({ provider: 'github', [field]: url }),
      )

      expect(response.status).toBe(403)
    },
  )
})

describe('CSRF', () => {
  // A Better Auth só confere a origem quando a requisição leva cookies: sem
  // cookie, não há sessão para outro site usar (e o CORS não deixa ler a resposta).
  test.each(['sign-out', 'delete-user'])(
    'recusa /%s vindo de outro site com o cookie de sessão',
    async (route) => {
      const { headers } = await createLoggedInUser('ana@exemplo.com')
      const fromOtherSite = new Request(`${BASE_URL}/api/auth/${route}`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://site-malicioso.example',
          cookie: headers.get('cookie') ?? '',
        },
        body: '{}',
      })

      const response = await auth.handler(fromOtherSite)

      expect(response.status).toBe(403)
    },
  )
})

describe('sair (CA-04)', () => {
  test('apaga a sessão do banco: logout de verdade', async () => {
    const { user, headers } = await createLoggedInUser('ana@exemplo.com')

    await auth.api.signOut({ headers })

    expect(await db.session.count({ where: { userId: user.id } })).toBe(0)
    expect(await auth.api.getSession({ headers })).toBeNull()
  })
})

describe('excluir conta (CA-08, CA-09)', () => {
  test('apaga o usuário, as contas de provedor e as sessões, e só dele', async () => {
    const ana = await createLoggedInUser('ana@exemplo.com')
    const bia = await createLoggedInUser('bia@exemplo.com')

    await auth.api.deleteUser({ headers: ana.headers, body: {} })

    const where = { userId: ana.user.id }
    expect(await db.user.count({ where: { id: ana.user.id } })).toBe(0)
    expect(await db.account.count({ where })).toBe(0)
    expect(await db.session.count({ where })).toBe(0)
    // A outra pessoa continua com tudo.
    expect(await db.user.count({ where: { id: bia.user.id } })).toBe(1)
    expect(await db.session.count({ where: { userId: bia.user.id } })).toBe(1)
  })

  test('com a sessão criada há mais de 1 dia, recusa e pede para entrar de novo', async () => {
    const { user, headers } = await createLoggedInUser('ana@exemplo.com')
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
    await db.session.updateMany({
      where: { userId: user.id },
      data: { createdAt: twoDaysAgo },
    })

    const error = await auth.api
      .deleteUser({ headers, body: {} })
      .catch((e: unknown) => e)

    expect(isAPIError(error) && error.body?.code).toBe('SESSION_EXPIRED')
    expect(await db.user.count({ where: { id: user.id } })).toBe(1)
  })
})
