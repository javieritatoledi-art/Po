// TMDB API client for XPlay.
// Token provided by the user; TMDB v4 read-only token is sent as Bearer.
const TMDB_TOKEN =
  "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIwYmU5MWZlYTc5OTY2NmE0ZTMxODI3Y2M0OTRmNTc5NyIsIm5iZiI6MTc3NTc3NTc1NC40OTQwMDAyLCJzdWIiOiI2OWQ4MzAwYTg3NGMyOTc2MGUwZGJjOTkiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.i0LY9yO_ZgAs92t18Ujdp2UqYBXIG6uoYkIiulGV93E";

const BASE = "https://api.themoviedb.org/3";

export const TMDB_IMG = (path: string | null | undefined, size: "w200" | "w300" | "w500" | "w780" | "w1280" | "original" = "w500") =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : "";

export interface TmdbMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date: string;
  genre_ids?: number[];
}

export interface TmdbMovieDetails extends TmdbMovie {
  runtime: number;
  genres: { id: number; name: string }[];
  tagline: string;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface TmdbVideo {
  key: string;
  site: string;
  type: string;
  name: string;
  official: boolean;
}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set("language", "es-ES");
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${TMDB_TOKEN}`,
      Accept: "application/json",
    },
  });
  if (!res.ok) throw new Error(`TMDB ${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

export const getTrending = () =>
  tmdbFetch<{ results: TmdbMovie[] }>("/trending/movie/week").then((r) => r.results);

export const getPopular = () =>
  tmdbFetch<{ results: TmdbMovie[] }>("/movie/popular").then((r) => r.results);

export const getTopRated = () =>
  tmdbFetch<{ results: TmdbMovie[] }>("/movie/top_rated").then((r) => r.results);

export const getNowPlaying = () =>
  tmdbFetch<{ results: TmdbMovie[] }>("/movie/now_playing").then((r) => r.results);

export const getMovieDetails = (id: number) =>
  tmdbFetch<TmdbMovieDetails>(`/movie/${id}`);

export const getMovieCredits = (id: number) =>
  tmdbFetch<{ cast: TmdbCastMember[] }>(`/movie/${id}/credits`).then((r) => r.cast);

export const getMovieVideos = (id: number) =>
  tmdbFetch<{ results: TmdbVideo[] }>(`/movie/${id}/videos`, { language: "es-ES,en-US" }).then(
    (r) => r.results
  );
