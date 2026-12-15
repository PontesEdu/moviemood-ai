import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

// Regra do ADR-0008: cores só por design tokens (definidos em src/app/globals.css).
// Este teste transforma a regra em verificação automática no CI.

function componentFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return componentFiles(path)
    return entry.name.endsWith('.tsx') ? [path] : []
  })
}

const HEX_COLOR = /#[0-9a-fA-F]{3,8}\b/
const ARBITRARY_COLOR =
  /\b(?:bg|text|border|ring|fill|stroke|from|to|via)-\[(?:#|rgb|hsl|oklch)/

test('componentes não usam cores soltas, só design tokens', () => {
  const violations = componentFiles('src').flatMap((file) =>
    readFileSync(file, 'utf8')
      .split('\n')
      .map((line, index) => ({ file, line: index + 1, text: line.trim() }))
      .filter(({ text }) => HEX_COLOR.test(text) || ARBITRARY_COLOR.test(text)),
  )

  expect(violations).toEqual([])
})
