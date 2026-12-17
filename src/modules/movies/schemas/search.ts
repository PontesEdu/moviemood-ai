import { z } from 'zod'

// Parâmetros da URL de /busca: entrada externa, validada com Zod (CLAUDE.md, regra 4).
// Um valor inesperado (ex.: ?q=a&q=b vira uma lista) é tratado como "sem termo".
export const searchParamsSchema = z.object({
  q: z.string().optional().catch(undefined),
})
