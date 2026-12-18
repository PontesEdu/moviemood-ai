import { execSync } from 'node:child_process'

// Roda uma vez antes de todos os testes: aplica as migrações no banco de
// testes, para que ele tenha as mesmas tabelas do app (ADR-0007: Postgres real).
// O DATABASE_URL já vem do .env.test (carregado no vitest.config.mts) ou, no CI,
// do ambiente do job.
export function setup() {
  const databaseUrl = process.env.DATABASE_URL ?? ''

  // Trava: nunca migrar um banco que não seja o de testes.
  if (!databaseUrl || new URL(databaseUrl).pathname !== '/moviemood_test') {
    throw new Error(
      'Os testes só podem migrar o banco moviemood_test. Confira o DATABASE_URL.',
    )
  }

  try {
    execSync('pnpm exec prisma migrate deploy', { stdio: 'pipe' })
  } catch (error) {
    // Mostra o motivo real (ex.: o Postgres não está no ar: rode `pnpm db:up`).
    const stderr = (error as { stderr?: Buffer }).stderr?.toString()
    throw new Error(`Falha ao migrar o banco de testes.\n${stderr ?? ''}`, {
      cause: error,
    })
  }
}
