import 'server-only'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from '../data/auth'

// Único jeito de ler a sessão no app (spec 003). A Better Auth confere o
// cookie assinado e busca a sessão no banco: o ID do usuário sai daqui, nunca
// de um parâmetro vindo do navegador (CLAUDE.md, regra 3).

/** A sessão da requisição atual, ou null se não há ninguém logado. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() })
}

/**
 * Para páginas e ações que exigem conta: sem sessão, leva para /entrar e
 * guarda a página para voltar depois do login (spec 003, CA-06).
 * Chame dentro do trecho com Suspense: nada do usuário pode ficar fora dele.
 */
export async function requireSession(returnTo: string) {
  const session = await getSession()
  if (!session) {
    redirect(`/entrar?${new URLSearchParams({ voltar: returnTo })}`)
  }
  return session
}
