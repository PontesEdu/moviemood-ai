import { fileURLToPath } from 'node:url'
import nextEnv from '@next/env'
import { defineConfig } from 'vitest/config'

// Carrega as variáveis como o Next.js faz no ambiente de teste:
// .env.test vale, .env.local é ignorado (os testes nunca usam o banco de desenvolvimento).
nextEnv.loadEnvConfig(process.cwd())

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      // 'server-only' quebra fora do Next.js; nos testes ele vira um arquivo vazio.
      'server-only': fileURLToPath(
        new URL('./node_modules/server-only/empty.js', import.meta.url),
      ),
    },
  },
  test: {
    projects: [
      {
        // Regras de negócio e código de servidor: *.test.ts
        extends: true,
        test: {
          name: 'server',
          environment: 'node',
          include: ['src/**/*.test.ts'],
        },
      },
      {
        // Componentes React, com um navegador simulado: *.test.tsx
        extends: true,
        test: {
          name: 'components',
          environment: 'jsdom',
          include: ['src/**/*.test.tsx'],
          setupFiles: ['./vitest.setup.ts'],
        },
      },
    ],
  },
})
