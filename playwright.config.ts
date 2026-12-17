import { loadEnvConfig } from '@next/env'
import { defineConfig, devices } from '@playwright/test'

// Carrega as variáveis como o `next start` faz, para o teste de segurança
// saber qual token procurar nos arquivos do build (CA-10).
loadEnvConfig(process.cwd())

const APP_URL = 'http://localhost:3100'
// Segunda cópia do app, com um token que a TMDB recusa: testa o estado
// "TMDB fora do ar" (CA-11) sem simular nada.
const BROKEN_TMDB_URL = 'http://localhost:3101'

// Os testes rodam contra o build de produção (rode `pnpm build` antes, ou use
// `pnpm test:e2e`) e contra a TMDB real (decisão do dono do produto, spec 001).
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Padrão da documentação: no CI, um teste que falhou roda de novo (rede).
  // Um teste que só passa na repetição aparece como "flaky" no relatório.
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { trace: 'on-first-retry' },
  projects: [
    {
      name: 'app',
      testIgnore: /tmdb-fora-do-ar/,
      use: { ...devices['Desktop Chrome'], baseURL: APP_URL },
    },
    {
      name: 'tmdb-fora-do-ar',
      testMatch: /tmdb-fora-do-ar/,
      use: { ...devices['Desktop Chrome'], baseURL: BROKEN_TMDB_URL },
    },
  ],
  webServer: [
    {
      command: 'pnpm start --port 3100',
      url: APP_URL,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'pnpm start --port 3101',
      url: BROKEN_TMDB_URL,
      env: { TMDB_READ_TOKEN: 'token-invalido-para-testar-o-erro' },
      // Os erros "A TMDB respondeu 401" desta cópia são o esperado.
      stderr: 'ignore',
      reuseExistingServer: false,
    },
  ],
})
