import { expect, test } from '@playwright/test'

// Roda no projeto "tmdb-fora-do-ar" (playwright.config.ts): a segunda cópia do
// app, cujo token a TMDB recusa (CA-11). A seção afetada mostra o erro e o
// resto da página continua funcionando.
// A home fica de fora: ela é montada no build, com dados reais, então esta
// cópia nunca mostra o erro nela.

const ERROR_MESSAGE = 'Não foi possível carregar os filmes agora.'

test('na busca, mostra o erro e mantém a página funcionando', async ({
  page,
}) => {
  await page.goto('/busca?q=duna')

  // O Next também tem um role="alert" (o anunciador de rotas): filtra o nosso.
  await expect(
    page.getByRole('alert').filter({ hasText: ERROR_MESSAGE }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Tentar de novo' }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Buscar filmes' }),
  ).toBeVisible()
  await expect(
    page.getByRole('searchbox', { name: 'Buscar filmes' }),
  ).toBeVisible()
})

test('em /descobrir, mostra o erro e os filtros continuam na tela', async ({
  page,
}) => {
  await page.goto('/descobrir?genero=28')

  await expect(
    page.getByRole('alert').filter({ hasText: ERROR_MESSAGE }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Filtrar' })).toBeVisible()
  // Sem a lista de gêneros, o campo continua, só com "Todos os gêneros".
  await expect(page.getByLabel('Gênero')).toBeVisible()
})

test('nos detalhes, mostra o erro com o título da página, sem quebrá-la', async ({
  page,
}) => {
  await page.goto('/filme/438631')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Detalhes do filme' }),
  ).toBeVisible()
  await expect(
    page
      .getByRole('alert')
      .filter({ hasText: 'Não foi possível carregar este filme agora.' }),
  ).toBeVisible()
  await expect(page).toHaveTitle('MovieMood AI')
})
