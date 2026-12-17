// Hook PreToolUse: impede rodar o gerenciador de pacotes de dentro do node_modules.
// Já aconteceu: o terminal ficou parado na pasta de documentação do Next, o pnpm
// instalou uma segunda cópia do React lá dentro e o app quebrou.
// Olha a pasta em que o comando vai rodar (o cwd, ou o `cd` no início do comando),
// não qualquer menção a node_modules no texto: ler a documentação continua livre.
// Saída 2 = bloqueia a chamada e mostra o motivo ao Claude.
import { readFileSync } from 'node:fs'

const input = JSON.parse(readFileSync(0, 'utf8'))
const command = input.tool_input?.command ?? ''
const cwd = input.cwd ?? ''

const NODE_MODULES = /(^|[\\/"'])node_modules([\\/]|$)/

// Um comando que começa com `cd <pasta>` (ou Set-Location) roda nessa pasta.
const firstCd = command.match(
  /^\s*(?:cd|Set-Location)\s+("[^"]*"|'[^']*'|[^\s;&|]+)/i,
)
const runsIn = firstCd ? firstCd[1] : cwd

const runsPackageManager = /\b(pnpm|npm|npx|yarn)\b/.test(command)

if (runsPackageManager && NODE_MODULES.test(runsIn)) {
  process.stderr.write(
    `Bloqueado: o comando rodaria dentro do node_modules (${runsIn}). ` +
      'Comece o comando com `cd` para a raiz do projeto.',
  )
  process.exit(2)
}
