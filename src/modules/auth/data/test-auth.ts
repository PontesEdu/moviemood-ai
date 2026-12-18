import 'server-only'
import { betterAuth } from 'better-auth'
import { testUtils } from 'better-auth/plugins'
import { authOptions } from './auth'

/**
 * SÓ PARA TESTES: a mesma configuração do app, mais o plugin de
 * testes da Better Auth, que cria usuários e sessões sem passar pelo Google.
 * A documentação do plugin pede uma instância separada: ele dá acesso a ações
 * privilegiadas e nunca pode ir para a instância de produção (auth.ts).
 * Uma regra do ESLint (eslint.config.mjs) reprova o import fora dos testes.
 */
export const testAuth = betterAuth({
  ...authOptions,
  // O nextCookies() (em authOptions.plugins) precisa ficar por último.
  plugins: [testUtils(), ...authOptions.plugins],
})
