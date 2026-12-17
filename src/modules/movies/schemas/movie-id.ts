import { z } from 'zod'

/**
 * ID do filme na URL (/filme/<id>): só dígitos, sem sinal nem zero à esquerda.
 * Qualquer outra coisa é "filme não encontrado" (CA-08).
 */
export const movieIdSchema = z
  .string()
  .regex(/^[1-9]\d{0,9}$/)
  .transform(Number)
