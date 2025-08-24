export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count?: number;
  genre_ids: number[];
  genres?: Genre[];
  runtime?: number;
  original_language: string;
  production_companies?: ProductionCompany[];
  status?: string;
}

export interface TVShow {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count?: number;
  genre_ids: number[];
  genres?: Genre[];
  episode_run_time?: number[];
  original_language: string;
  networks?: Network[];
  created_by?: Creator[];
  number_of_episodes?: number;
  number_of_seasons?: number;
  status?: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface ProductionCompany {
  id: number;
  name: string;
  logo_path?: string | null;
  origin_country: string;
}

export interface Network {
  id: number;
  name: string;
  logo_path?: string | null;
  origin_country: string;
}

export interface Creator {
  id: number;
  name: string;
  profile_path?: string | null;
}

export interface Cast {
  id: number;
  name: string;
  character: string;
  profile_path?: string | null;
  order: number;
}

export interface Crew {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path?: string | null;
}

export interface Credits {
  cast: Cast[];
  crew: Crew[];
}

export interface TMDBResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface SpinResult {
  id: number;
  title: string;
  type: 'movie' | 'tv';
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  vote_count?: number;
  genres?: Genre[];
  runtime?: number;
  episode_run_time?: number[];
  production_companies?: ProductionCompany[];
  networks?: Network[];
  created_by?: Creator[];
  number_of_episodes?: number;
  number_of_seasons?: number;
  status?: string;
  original_language: string;
  cast?: Cast[];
}
