// Tipos do domínio: o formato que o resto do app usa.
// Não dependem do formato da TMDB (snake_case, campos extras).

export type Movie = {
  id: number
  title: string
  overview: string
  posterPath: string | null
  backdropPath: string | null
  /** Data de estreia (AAAA-MM-DD) ou null se a TMDB não informar. */
  releaseDate: string | null
  year: number | null
  /** Nota de 0 a 10, ou null para lançamentos futuros e filmes sem votos. */
  rating: number | null
  isUpcoming: boolean
}

export type CastMember = {
  id: number
  name: string
  character: string | null
  profilePath: string | null
}

export type Trailer = {
  youtubeKey: string
  name: string
}

export type MovieDetails = Movie & {
  tagline: string | null
  /** Duração formatada, ex.: "2h 35min". */
  runtime: string | null
  genres: string[]
  cast: CastMember[]
  trailer: Trailer | null
  similar: Movie[]
}
