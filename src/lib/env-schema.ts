import { z } from 'zod'

// Cada funcionalidade acrescenta aqui as variáveis que passar a usar.
const envSchema = z.object({
  TMDB_READ_TOKEN: z.string().trim().min(1),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  // Contas (spec 003, Better Auth). O segredo assina os cookies de sessão e
  // criptografa os tokens dos provedores: no mínimo 32 caracteres.
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
  GOOGLE_CLIENT_ID: z.string().trim().min(1),
  GOOGLE_CLIENT_SECRET: z.string().trim().min(1),
  GITHUB_CLIENT_ID: z.string().trim().min(1),
  GITHUB_CLIENT_SECRET: z.string().trim().min(1),
})

export type Env = z.infer<typeof envSchema>

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source)

  if (!result.success) {
    // Só os nomes: o valor de um segredo nunca pode aparecer em log.
    const names = [
      ...new Set(result.error.issues.map((issue) => issue.path.join('.'))),
    ]
    throw new Error(
      `Variáveis de ambiente ausentes ou inválidas: ${names.join(', ')}. ` +
        'Confira o .env.local usando o .env.example como modelo.',
    )
  }

  return result.data
}
