import type { Trailer } from '../schemas/movie'
import type { TmdbVideo } from '../schemas/tmdb'

/**
 * Escolhe o trailer (CA-09): o trailer oficial do YouTube em português;
 * se não houver, o oficial em inglês; se não houver, nenhum.
 */
export function pickTrailer(videos: TmdbVideo[]): Trailer | null {
  const officialTrailers = videos.filter(
    (video) =>
      video.site === 'YouTube' && video.type === 'Trailer' && video.official,
  )

  for (const language of ['pt', 'en']) {
    const match = officialTrailers.find((video) => video.iso_639_1 === language)
    if (match) return { youtubeKey: match.key, name: match.name }
  }

  return null
}
