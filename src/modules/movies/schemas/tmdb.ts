import { z } from 'zod'

// Formato das respostas da API da TMDB (v3), validado com Zod.
// Campos que não usamos são descartados; campos que a TMDB pode mandar
// vazios ou nulos estão marcados assim, para não quebrar a validação.

export const tmdbMovieSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  overview: z.string(),
  poster_path: z.string().nullable(),
  backdrop_path: z.string().nullable(),
  release_date: z.string().optional().default(''),
  vote_average: z.number(),
  vote_count: z.number().int(),
})

export const tmdbMovieListSchema = z.object({
  results: z.array(tmdbMovieSchema),
})

// /discover/movie: a paginação é usada para "Anterior" e "Próxima" (spec 002, CA-07).
export const tmdbDiscoverSchema = tmdbMovieListSchema.extend({
  page: z.number().int(),
  total_pages: z.number().int(),
})

export const tmdbGenreListSchema = z.object({
  genres: z.array(z.object({ id: z.number().int(), name: z.string() })),
})

const tmdbWatchProviderSchema = z.object({
  provider_id: z.number().int(),
  provider_name: z.string(),
  logo_path: z.string().nullable(),
  // Só serve para ordenar: se faltar, o serviço vai para o fim da lista em vez
  // de derrubar a página de detalhes, que já funcionava sem o "onde assistir".
  display_priority: z.number().int().catch(Number.MAX_SAFE_INTEGER),
})

// Só o Brasil é validado: os outros países são descartados, para um dado
// estranho de outro país não derrubar a página de detalhes.
const tmdbWatchProvidersSchema = z.object({
  results: z.object({
    BR: z
      .object({
        // Vai para um href: só https. Inválido, some o link e a página continua.
        link: z
          .url({ protocol: /^https$/ })
          .optional()
          .catch(undefined),
        flatrate: z.array(tmdbWatchProviderSchema).optional(),
        free: z.array(tmdbWatchProviderSchema).optional(),
        ads: z.array(tmdbWatchProviderSchema).optional(),
        rent: z.array(tmdbWatchProviderSchema).optional(),
        buy: z.array(tmdbWatchProviderSchema).optional(),
      })
      .optional(),
  }),
})

export const tmdbVideoSchema = z.object({
  key: z.string(),
  site: z.string(),
  type: z.string(),
  official: z.boolean(),
  iso_639_1: z.string(),
  name: z.string(),
})

export const tmdbMovieDetailsSchema = tmdbMovieSchema.extend({
  tagline: z.string().nullable().optional().default(null),
  runtime: z.number().int().nullable(),
  genres: z.array(z.object({ id: z.number().int(), name: z.string() })),
  credits: z.object({
    cast: z.array(
      z.object({
        id: z.number().int(),
        name: z.string(),
        character: z.string().nullable().optional().default(null),
        profile_path: z.string().nullable(),
      }),
    ),
  }),
  videos: z.object({ results: z.array(tmdbVideoSchema) }),
  recommendations: z.object({ results: z.array(tmdbMovieSchema) }),
  'watch/providers': tmdbWatchProvidersSchema,
})

export type TmdbMovie = z.infer<typeof tmdbMovieSchema>
export type TmdbVideo = z.infer<typeof tmdbVideoSchema>
export type TmdbWatchProvider = z.infer<typeof tmdbWatchProviderSchema>
export type TmdbMovieDetails = z.infer<typeof tmdbMovieDetailsSchema>
