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

export type Genre = {
  id: number
  name: string
}

export type WatchProvider = {
  id: number
  name: string
  logoPath: string | null
}

/** Onde assistir no Brasil (spec 002), em grupos na ordem de destaque da TMDB. */
export type WatchProviders = {
  /** Página do filme na TMDB, com todas as opções (D6); null se o link faltar ou for inválido. */
  link: string | null
  subscription: WatchProvider[]
  /** Gratuitos e com anúncios. */
  free: WatchProvider[]
  rent: WatchProvider[]
  buy: WatchProvider[]
}

/** Uma página de resultados de /descobrir. */
export type DiscoverPage = {
  movies: Movie[]
  page: number
  /** Já limitado a 500, o máximo que a TMDB devolve (CA-07). */
  totalPages: number
}

export type MovieDetails = Movie & {
  tagline: string | null
  /** Duração formatada, ex.: "2h 35min". */
  runtime: string | null
  genres: string[]
  cast: CastMember[]
  trailer: Trailer | null
  similar: Movie[]
  /** null quando o filme não está em nenhum serviço no Brasil (CA-14). */
  watchProviders: WatchProviders | null
}
