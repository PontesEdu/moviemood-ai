// O Next.js executa register() uma vez, antes de o servidor aceitar requisições.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./lib/env')
  }
}
