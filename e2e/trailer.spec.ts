import { expect, test } from '@playwright/test'

// Duna (438631): filme antigo e estável, com trailer oficial na TMDB.
const DUNA = '/filme/438631'

test('o player do YouTube só carrega depois do clique (CA-09)', async ({
  page,
}) => {
  const youtubeRequests: string[] = []
  page.on('request', (request) => {
    if (/youtube(-nocookie)?\.com/.test(new URL(request.url()).host)) {
      youtubeRequests.push(request.url())
    }
  })

  await page.goto(DUNA)
  // Aqui a espera pela rede parada é o próprio teste: prova que nenhuma
  // requisição ao YouTube sai antes do clique.
  await page.waitForLoadState('networkidle')
  expect(youtubeRequests).toEqual([])

  await page
    .getByRole('button', { name: 'Assistir ao trailer de Duna' })
    .click()

  await expect(page.getByTitle('Trailer de Duna')).toHaveAttribute(
    'src',
    /^https:\/\/www\.youtube-nocookie\.com\/embed\//,
  )
})

// O Next esconde a página anterior em vez de destruí-la; o vídeo não pode
// continuar tocando escondido (bug encontrado no PR 4).
test('ao sair da página, o trailer para', async ({ page }) => {
  await page.goto(DUNA)
  await page
    .getByRole('button', { name: 'Assistir ao trailer de Duna' })
    .click()
  await expect(page.locator('iframe')).toHaveCount(1)

  await page.getByRole('link', { name: 'MovieMood AI' }).click()
  await expect(page).toHaveURL('/')

  // Conta também os elementos escondidos: o player tem que sair do DOM.
  await expect(page.locator('iframe')).toHaveCount(0)
})
