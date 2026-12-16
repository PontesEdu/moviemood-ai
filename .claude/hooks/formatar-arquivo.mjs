// Hook PostToolUse: formata com o Prettier todo arquivo que o Claude criar ou editar.
// Respeita o .prettierignore e ignora tipos que o Prettier não conhece.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const input = JSON.parse(readFileSync(0, 'utf8'))
const filePath = input.tool_input?.file_path
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const prettier = path.join(projectDir, 'node_modules/prettier/bin/prettier.cjs')

if (filePath && existsSync(prettier)) {
  const result = spawnSync(
    process.execPath,
    [prettier, '--write', '--ignore-unknown', filePath],
    { cwd: projectDir, encoding: 'utf8' },
  )
  if (result.status !== 0) {
    // Saída 2 no PostToolUse não desfaz a edição: só mostra o erro ao Claude.
    process.stderr.write(
      result.stderr || 'O Prettier falhou ao formatar o arquivo.',
    )
    process.exit(2)
  }
}
