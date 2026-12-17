/** Formata a duração em minutos como "2h 35min", "2h" ou "45min". */
export function formatRuntime(
  minutes: number | null | undefined,
): string | null {
  if (!minutes || minutes <= 0) return null

  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60

  if (hours === 0) return `${rest}min`
  if (rest === 0) return `${hours}h`
  return `${hours}h ${rest}min`
}

const MIN_QUERY_LENGTH = 2
export const MAX_QUERY_LENGTH = 100

/**
 * Normaliza o termo de busca (CA-05): tira espaços extras e corta em 100 caracteres.
 * Retorna null quando o termo é curto demais para buscar.
 */
export function normalizeSearchQuery(
  raw: string | null | undefined,
): string | null {
  const query = (raw ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, MAX_QUERY_LENGTH)
    .trim()
  return query.length >= MIN_QUERY_LENGTH ? query : null
}

/** Formata a nota no padrão brasileiro: 7.8 → "7,8". */
export function formatRating(rating: number): string {
  return rating.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

/** Formata a data de estreia (AAAA-MM-DD) como "01/03/2027", sem conversão de fuso. */
export function formatReleaseDate(releaseDate: string): string {
  const [year, month, day] = releaseDate.split('-')
  return `${day}/${month}/${year}`
}
