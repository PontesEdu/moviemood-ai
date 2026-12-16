// Hook PreToolUse: impede comandos de terminal que citam .env.local (ou .env.*.local),
// onde ficam as chaves reais. As regras de "permissions.deny" já bloqueiam Read e Edit;
// este hook cobre comandos como `cat .env.local` ou `node -e "...readFileSync('.env.local')"`.
// Saída 2 = bloqueia a chamada e mostra o motivo ao Claude.
import { readFileSync } from 'node:fs'

const input = JSON.parse(readFileSync(0, 'utf8'))
const command = input.tool_input?.command ?? ''

if (/\.env(\.[\w-]+)?\.local\b/.test(command)) {
  process.stderr.write(
    'Bloqueado: o comando acessa um arquivo .env*.local, que guarda segredos. ' +
      'Use o .env.example para saber quais variáveis existem.',
  )
  process.exit(2)
}
