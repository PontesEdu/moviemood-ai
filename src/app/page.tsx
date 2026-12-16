import {
  FeaturedMovieSection,
  TopRatedMoviesSection,
  TrendingMoviesSection,
} from '@/modules/movies/components/home-sections'

export default function Home() {
  return (
    <main className="flex-1">
      <h1 className="sr-only">MovieMood AI: descubra filmes</h1>
      <FeaturedMovieSection />
      <TrendingMoviesSection />
      <TopRatedMoviesSection />
    </main>
  )
}
