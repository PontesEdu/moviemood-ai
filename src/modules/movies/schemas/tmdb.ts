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
  page: z.number().int(),
  total_pages: z.number().int(),
  total_results: z.number().int(),
  results: z.array(tmdbMovieSchema),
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
  similar: z.object({ results: z.array(tmdbMovieSchema) }),
})

export type TmdbMovie = z.infer<typeof tmdbMovieSchema>
export type TmdbVideo = z.infer<typeof tmdbVideoSchema>
export type TmdbMovieDetails = z.infer<typeof tmdbMovieDetailsSchema>
