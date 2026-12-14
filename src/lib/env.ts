import 'server-only'
import { parseEnv } from './env-schema'

// Único lugar do projeto que lê segredos de process.env.
export const env = parseEnv(process.env)
