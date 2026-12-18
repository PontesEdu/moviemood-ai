import { toNextJsHandler } from 'better-auth/next-js'
import { auth } from '@/modules/auth/data/auth'

// Rotas da Better Auth (entrar, sair, retorno do Google e do GitHub, sessão).
export const { GET, POST } = toNextJsHandler(auth)
