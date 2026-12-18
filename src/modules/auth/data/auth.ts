import 'server-only'
import { type BetterAuthOptions, betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { nextCookies } from 'better-auth/next-js'
import { db } from '@/lib/db'
import { env } from '@/lib/env'

// Contas do MovieMood AI (spec 003, ADR-0005): Better Auth com sessões no
// nosso Postgres e login só por Google e GitHub.
// As opções ficam separadas porque os testes criam uma segunda instância com
// o plugin de testes da Better Auth (test-auth.ts), que não pode ir para produção.
export const authOptions = {
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: prismaAdapter(db, { provider: 'postgresql' }),
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    },
  },
  account: {
    // Não usamos os tokens dos provedores; se o banco vazar, eles não servem
    // para nada criptografados (spec 003, D7). Por padrão vão em texto puro.
    encryptOAuthTokens: true,
    // Mesma pessoa, mesmo e-mail, no Google e no GitHub: as contas se ligam ao
    // mesmo usuário só se o e-mail estiver verificado nos dois lados (no provedor
    // e no usuário que já existe). Nenhum provedor é aceito sem verificar o
    // e-mail, e e-mails diferentes nunca se ligam (evita tomada de conta).
    // É o padrão da Better Auth, declarado para uma atualização não mudar em silêncio.
    accountLinking: {
      enabled: true,
      trustedProviders: [],
      allowDifferentEmails: false,
    },
  },
  user: {
    // Excluir a conta (RNF-08). Para quem entra por OAuth, a Better Auth exige
    // uma sessão recente (menos de 1 dia) para permitir (spec 003, D4).
    deleteUser: { enabled: true },
  },
  advanced: {
    // Confere a origem das requisições e os endereços de volta (proteção contra
    // CSRF e open redirect). Já é o padrão em produção, mas a Better Auth desliga
    // essa checagem quando NODE_ENV=test; declarando aqui, os testes verificam
    // a proteção de verdade (spec 003, CA-02).
    disableOriginCheck: false,
  },
  // Deixa as Server Actions gravarem os cookies de sessão. Fica por último.
  plugins: [nextCookies()],
} satisfies BetterAuthOptions

export const auth = betterAuth(authOptions)
