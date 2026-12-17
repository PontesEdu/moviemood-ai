import { expect, test } from '@playwright/test'

// Fluxos da spec 001 contra a TMDB real. A lista de filmes muda toda semana,
// então os testes comparam o que aparece na tela, nunca um filme específico.

test('da home, clicar num filme abre os detalhes dele (CA-01, CA-02, CA-07)', async ({
  page,
}) => {
  await page.goto('/')

  // As três seções da home aparecem com filmes (CA-01).
  await expect(page.getByText('Destaque da semana')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver detalhes' })).toBeVisible()
  const topRated = page.locator('section', {
    has: page.getByRole('heading', { name: 'Mais bem avaliados' }),
  })
  await expect(topRated.getByRole('link').first()).toBeVisible()

  const trending = page.locator('section', {
    has: page.getByRole('heading', { name: 'Em alta esta semana' }),
  })
  const firstCard = trending.getByRole('link').first()
  const title = await firstCard.getByRole('heading').innerText()

  await firstCard.click()

  await expect(page).toHaveURL(/\/filme\/\d+$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
})

test('digitar no cabeçalho busca sem Enter e leva aos detalhes (CA-03)', async ({
  page,
}) => {
  await page.goto('/')

  await page.getByRole('searchbox', { name: 'Buscar filmes' }).fill('duna')

  await expect(page).toHaveURL(/\/busca\?q=duna$/)
  await expect(page.getByRole('status')).toHaveText('Resultados para "duna"')

  const firstResult = page.getByRole('main').getByRole('listitem').first()
  const title = await firstResult.getByRole('heading').innerText()
  await firstResult.getByRole('link').click()

  await expect(page).toHaveURL(/\/filme\/\d+$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
})

test('o link da busca pode ser aberto direto e recarregado (CA-04)', async ({
  page,
}) => {
  await page.goto('/busca?q=duna')
  await expect(page.getByRole('status')).toHaveText('Resultados para "duna"')
  await expect(
    page.getByRole('main').getByRole('listitem').first(),
  ).toBeVisible()

  await page.reload()
  await expect(page.getByRole('status')).toHaveText('Resultados para "duna"')
  await expect(
    page.getByRole('searchbox', { name: 'Buscar filmes' }),
  ).toHaveValue('duna')
})

test('busca sem resultados avisa e oferece voltar para o início (CA-06)', async ({
  page,
}) => {
  await page.goto('/busca?q=xqzwkvjxqzw')

  await expect(page.getByRole('status')).toHaveText(
    'Nenhum filme encontrado para "xqzwkvjxqzw". Confira a grafia ou tente outro título.',
  )

  await page.getByRole('link', { name: 'Voltar para o início' }).click()
  await expect(page).toHaveURL('/')
})

for (const id of ['abc', '999999999']) {
  test(`/filme/${id} mostra "Filme não encontrado" e não é indexado (CA-08)`, async ({
    page,
  }) => {
    await page.goto(`/filme/${id}`)

    await expect(
      page.getByRole('heading', { level: 1, name: 'Filme não encontrado' }),
    ).toBeVisible()
    await expect(page.locator('head meta[name="robots"]')).toHaveAttribute(
      'content',
      /noindex/,
    )
  })
}

for (const path of ['/', '/filme/438631', '/descobrir']) {
  test(`${path} cabe em 360 px, sem rolagem horizontal (CA-13)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeAttached()

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
    expect(overflows).toBe(false)

    // A busca ocupa a linha toda no celular: o texto "Buscar filmes" cabe
    // (spec 002, CA-16; antes aparecia "Buscar filn").
    const searchBox = await page
      .getByRole('searchbox', { name: 'Buscar filmes' })
      .boundingBox()
    expect(searchBox?.width).toBeGreaterThan(300)
  })
}

test('a busca não mostra filmes obscuros, sem nenhum voto (spec 002, CA-15)', async ({
  page,
}) => {
  // Na TMDB, "duna" traz vários filmes com 0 votos (conferido em 2026-12; a
  // sabotagem do filtro fez este teste falhar). Se um dia não trouxer mais,
  // o teste passa mesmo sem o filtro: o teste de unidade de isObscure cobre a regra.
  await page.goto('/busca?q=duna')

  const cards = page.getByRole('main').getByRole('listitem')
  await expect(cards.first()).toBeVisible()
  // Todo cartão tem nota ou data de estreia: nenhum filme sem votos já lançado.
  for (const text of await cards.allInnerTexts()) {
    expect(text).toMatch(/Nota|Estreia/)
  }
})
