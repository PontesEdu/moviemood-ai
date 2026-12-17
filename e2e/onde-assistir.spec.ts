import { expect, test } from '@playwright/test'

// Duna (438631) está em streaming no Brasil há anos. Os serviços mudam com o
// tempo, então o teste confere a estrutura da seção, não serviços específicos.
test('os detalhes mostram onde assistir no Brasil, com o crédito à JustWatch (CA-11 a CA-13)', async ({
  page,
}) => {
  await page.goto('/filme/438631')

  await expect(
    page.getByRole('heading', { level: 2, name: 'Onde assistir' }),
  ).toBeVisible()

  // Pelo menos um grupo, com pelo menos um serviço.
  const groups = page.getByRole('list', {
    name: /^(Assinatura|Grátis|Alugar|Comprar)$/,
  })
  await expect(groups.first().getByRole('listitem').first()).toBeVisible()

  const link = page.getByRole('link', { name: /Ver todas as opções/ })
  await expect(link).toHaveAttribute(
    'href',
    /^https:\/\/www\.themoviedb\.org\/movie\/438631/,
  )
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(page.getByText('Dados de JustWatch')).toBeVisible()
})
