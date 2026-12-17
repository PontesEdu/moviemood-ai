import { expect, type Page, test } from '@playwright/test'

// /descobrir (spec 002) contra a TMDB real: os testes conferem as regras dos
// filtros nos filmes que aparecem, nunca filmes específicos.

function movieCards(page: Page) {
  return page.getByRole('main').getByRole('list').first().getByRole('listitem')
}

test('sem filtros, mostra 20 filmes populares (CA-01)', async ({ page }) => {
  await page.goto('/descobrir')

  await expect(movieCards(page)).toHaveCount(20)
})

test('filtros combinados ficam na URL e continuam depois de recarregar (CA-02, CA-03)', async ({
  page,
}) => {
  await page.goto('/descobrir')

  await page.getByLabel('Gênero').selectOption({ label: 'Ficção científica' })
  await page.getByLabel('Década').selectOption({ label: 'Anos 80' })
  await page.getByLabel('Duração').selectOption({ label: 'Até 2h' })
  await page.getByLabel('Nota mínima').selectOption({ label: '7+' })
  await page
    .getByLabel('Ordenar por')
    .selectOption({ label: 'Mais bem avaliados' })
  await page.getByRole('button', { name: 'Filtrar' }).click()

  await expect(page).toHaveURL(
    /genero=878&decada=1980&duracao=ate-120&nota=7&ordem=bem-avaliados/,
  )
  await expect(movieCards(page).first()).toBeVisible()

  // Todos os filmes são dos anos 80 (o ano aparece no cartão).
  const years = (await movieCards(page).locator('p').allInnerTexts()).filter(
    (text) => /^\d{4}$/.test(text),
  )
  expect(years.length).toBeGreaterThan(0)
  for (const year of years) {
    expect(Number(year)).toBeGreaterThanOrEqual(1980)
    expect(Number(year)).toBeLessThanOrEqual(1989)
  }

  await page.reload()
  await expect(page.getByLabel('Gênero')).toHaveValue('878')
  await expect(page.getByLabel('Década')).toHaveValue('1980')
  await expect(page.getByLabel('Ordenar por')).toHaveValue('bem-avaliados')
})

test('valores inválidos na URL são ignorados, sem erro (CA-04)', async ({
  page,
}) => {
  await page.goto('/descobrir?genero=abc&nota=99&pagina=-1')

  await expect(movieCards(page)).toHaveCount(20)
  await expect(page.getByLabel('Nota mínima')).toHaveValue('')
})

test('"Próxima" e "Anterior" mudam a página sem perder os filtros (CA-07)', async ({
  page,
}) => {
  await page.goto('/descobrir?genero=28')

  await page.getByRole('link', { name: 'Próxima' }).click()
  await expect(page).toHaveURL(/\/descobrir\?genero=28&pagina=2$/)
  await expect(page.getByText('Página 2 de')).toBeVisible()

  await page.getByRole('link', { name: 'Anterior' }).click()
  await expect(page).toHaveURL(/\/descobrir\?genero=28$/)
})

test('na página 500, limite da TMDB, não há "Próxima" (CA-07)', async ({
  page,
}) => {
  await page.goto('/descobrir?pagina=500')

  await expect(page.getByText('Página 500 de 500')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Próxima' })).toHaveCount(0)
})

test('sem resultados, "Limpar filtros" volta para /descobrir com os campos limpos (CA-08)', async ({
  page,
}) => {
  // Um gênero que não existe passa pela validação e não traz nenhum filme.
  await page.goto('/descobrir?genero=999999&nota=8')

  await expect(page.getByRole('status')).toHaveText(
    'Nenhum filme com esses filtros.',
  )
  await page.getByRole('link', { name: 'Limpar filtros' }).click()

  await expect(page).toHaveURL(/\/descobrir$/)
  await expect(page.getByLabel('Nota mínima')).toHaveValue('')
  await expect(movieCards(page)).toHaveCount(20)
})

test('o cabeçalho leva para /descobrir', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('link', { name: 'Descobrir' }).click()

  await expect(page).toHaveURL('/descobrir')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Descobrir filmes' }),
  ).toBeVisible()
})

test('filtrar a partir de outra página volta para a página 1', async ({
  page,
}) => {
  await page.goto('/descobrir?genero=28&pagina=3')

  await page.getByLabel('Década').selectOption({ label: 'Anos 90' })
  await page.getByRole('button', { name: 'Filtrar' }).click()

  await expect(page).toHaveURL(/decada=1990/)
  expect(new URL(page.url()).searchParams.has('pagina')).toBe(false)
})

test('o "voltar" do navegador volta para os filtros anteriores (CA-09)', async ({
  page,
}) => {
  await page.goto('/descobrir?genero=28')

  await page.getByLabel('Década').selectOption({ label: 'Anos 90' })
  await page.getByRole('button', { name: 'Filtrar' }).click()
  await expect(page).toHaveURL(/decada=1990/)

  await page.goBack()

  await expect(page).toHaveURL(/\/descobrir\?genero=28$/)
  await expect(page.getByLabel('Década')).toHaveValue('')
  await expect(page.getByLabel('Gênero')).toHaveValue('28')
})

test('página além do total avisa e leva para a primeira página', async ({
  page,
}) => {
  // Ficção científica dos anos 80 com nota 7+ tem poucas páginas.
  await page.goto('/descobrir?genero=878&decada=1980&nota=7&pagina=400')

  await expect(page.getByRole('status')).toHaveText(
    'Esta página não existe para esses filtros.',
  )
  await page.getByRole('link', { name: 'Ir para a primeira página' }).click()
  await expect(page).toHaveURL(/\/descobrir\?genero=878&decada=1980&nota=7$/)
  await expect(movieCards(page).first()).toBeVisible()
})

test('um atalho de humor da home abre /descobrir já filtrado (CA-10)', async ({
  page,
}) => {
  await page.goto('/')

  await page
    .getByRole('navigation', { name: 'Atalhos de humor' })
    .getByRole('link', { name: 'Quero me emocionar' })
    .click()

  await expect(page).toHaveURL(/\/descobrir\?genero=18&nota=7$/)
  await expect(page.getByLabel('Gênero')).toHaveValue('18')
  await expect(page.getByLabel('Nota mínima')).toHaveValue('7')
  await expect(movieCards(page).first()).toBeVisible()
})
