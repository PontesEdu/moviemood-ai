import 'server-only'
import { betterAuth } from 'better-auth'
import { testUtils } from 'better-auth/plugins'
import { authOptions } from './auth'

/**
 * SÓ PARA TESTES (Vitest e E2E): a mesma configuração do app, mais o plugin de
 * testes da Better Auth, que cria usuários e sessões sem passar pelo Google.
 * A documentação do plugin pede uma instância separada: ele dá acesso a ações
 * privilegiadas e nunca pode ir para a instância de produção (auth.ts).
 */
export const testAuth = betterAuth({
  ...authOptions,
  plugins: [...authOptions.plugins, testUtils()],
})
