import nextEnv from '@next/env'
import { defineConfig } from 'prisma/config'

// Carrega os .env* com as mesmas regras do Next.js (inclusive o .env.local).
nextEnv.loadEnvConfig(process.cwd())

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Opcional para o `prisma generate`, que não precisa de banco.
  // Os comandos de migração avisam se a variável estiver ausente.
  datasource: { url: process.env.DATABASE_URL },
})
