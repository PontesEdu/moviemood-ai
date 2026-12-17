import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'

// CA-10: o token da TMDB nunca chega ao navegador.

test('o navegador nunca chama a API da TMDB', async ({ page }) => {
  const tmdbApiRequests: string[] = []
  page.on('request', (request) => {
    if (new URL(request.url()).host === 'api.themoviedb.org') {
      tmdbApiRequests.push(request.url())
    }
  })

  await page.goto('/')
  await page.getByRole('searchbox', { name: 'Buscar filmes' }).fill('duna')
  await expect(page).toHaveURL(/\/busca\?q=duna$/)
  await page.getByRole('main').getByRole('link').first().click()
  await expect(page).toHaveURL(/\/filme\/\d+$/)

  expect(tmdbApiRequests).toEqual([])
})

// O que o build entrega ao navegador: o JavaScript e o CSS (.next/static) e as
// páginas montadas no build, em HTML e no formato do React (.html e .rsc).
function filesSentToBrowser() {
  const listFiles = (...dir: string[]) =>
    readdirSync(path.join(process.cwd(), ...dir), {
      recursive: true,
      withFileTypes: true,
    })
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(entry.parentPath, entry.name))

  const prerenderedPages = listFiles('.next', 'server', 'app').filter((file) =>
    /\.(html|rsc)$/.test(file),
  )
  return [...listFiles('.next', 'static'), ...prerenderedPages]
}

test('o token não está nos arquivos que o build entrega ao navegador', () => {
  const token = process.env.TMDB_READ_TOKEN
  expect(token, 'TMDB_READ_TOKEN precisa estar definido').toBeTruthy()

  const files = filesSentToBrowser()
  expect(files.some((file) => file.endsWith('.html'))).toBe(true)

  // Só os nomes dos arquivos aparecem no erro, nunca o token.
  const filesWithToken = files.filter((file) =>
    readFileSync(file, 'utf8').includes(token!),
  )
  expect(filesWithToken).toEqual([])
})
