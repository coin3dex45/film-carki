import axios from 'axios';
import type { Movie, TVShow, Genre, TMDBResponse, SpinResult, Cast } from '@/core/types/movie';

const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const BASE_URL = process.env.NEXT_PUBLIC_TMDB_BASE_URL;

// API key kontrolü - client-side için
export const isApiConfigured = Boolean(
  API_KEY && 
  API_KEY !== 'your_api_key_here' && 
  BASE_URL
);

console.log('🔧 API Configuration Check:', {
  API_KEY: API_KEY ? '✅ Mevcut' : '❌ Yok',
  BASE_URL: BASE_URL ? '✅ Mevcut' : '❌ Yok',
  isApiConfigured
});

const tmdbApi = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: API_KEY,
    language: 'tr-TR',
  },
});

export class MovieService {
  // API yapılandırması kontrolü
  static isApiConfigured(): boolean {
    const configured = Boolean(
      API_KEY && 
      API_KEY !== 'your_api_key_here' && 
      BASE_URL
    );
    console.log('🔑 API Configuration Check in MovieService:', {
      API_KEY: API_KEY ? `${API_KEY.substring(0, 8)}...` : 'YOK',
      BASE_URL: BASE_URL || 'YOK',
      configured
    });
    return configured;
  }

  // Film detaylarını getir (cast dahil)
  static async getMovieDetails(movieId: number): Promise<any> {
    try {
      const [detailsRes, creditsRes] = await Promise.all([
        tmdbApi.get(`/movie/${movieId}`),
        tmdbApi.get(`/movie/${movieId}/credits`)
      ]);

      return {
        ...detailsRes.data,
        cast: creditsRes.data.cast.slice(0, 10), // İlk 10 oyuncu
        crew: creditsRes.data.crew
      };
    } catch (error) {
      console.error('Error fetching movie details:', error);
      return null;
    }
  }

  // Dizi detaylarını getir (cast dahil)
  static async getTVDetails(tvId: number): Promise<any> {
    try {
      const [detailsRes, creditsRes] = await Promise.all([
        tmdbApi.get(`/tv/${tvId}`),
        tmdbApi.get(`/tv/${tvId}/credits`)
      ]);

      return {
        ...detailsRes.data,
        cast: creditsRes.data.cast.slice(0, 10), // İlk 10 oyuncu
        crew: creditsRes.data.crew
      };
    } catch (error) {
      console.error('Error fetching TV details:', error);
      return null;
    }
  }

  // Türleri getir
  static async getGenres(): Promise<{ movieGenres: Genre[], tvGenres: Genre[] }> {
    try {
      const [movieGenresRes, tvGenresRes] = await Promise.all([
        tmdbApi.get('/genre/movie/list'),
        tmdbApi.get('/genre/tv/list')
      ]);

      return {
        movieGenres: movieGenresRes.data.genres,
        tvGenres: tvGenresRes.data.genres
      };
    } catch (error) {
      console.error('Error fetching genres:', error);
      throw new Error('API bağlantısı başarısız. Lütfen API key\'ini kontrol edin.');
    }
  }

  // Film keşfetme
  static async discoverMovies(
    genreIds?: number[],
    minYear?: number,
    maxYear?: number,
    minRating?: number,
    page: number = 1
  ): Promise<TMDBResponse<Movie>> {
    const params: any = {
      page,
      sort_by: 'popularity.desc',
      include_adult: false,
      include_video: false,
    };

    if (genreIds && genreIds.length > 0) {
      params.with_genres = genreIds.join(',');
    }

    if (minYear) {
      params.primary_release_date_gte = `${minYear}-01-01`;
    }

    if (maxYear) {
      params.primary_release_date_lte = `${maxYear}-12-31`;
    }

    if (minRating) {
      params.vote_average_gte = minRating;
      params.vote_count_gte = 100;
    }

    const response = await tmdbApi.get('/discover/movie', { params });
    console.log('🎬 Movies API params:', params);
    console.log('🎬 Movies API response:', response.data.results?.length || 0, 'movies');
    return response.data;
  }

  // Dizi keşfetme
  static async discoverTVShows(
    genreIds?: number[],
    minYear?: number,
    maxYear?: number,
    minRating?: number,
    page: number = 1
  ): Promise<TMDBResponse<TVShow>> {
    const params: any = {
      page,
      sort_by: 'popularity.desc',
      include_adult: false,
    };

    if (genreIds && genreIds.length > 0) {
      params.with_genres = genreIds.join(',');
    }

    if (minYear) {
      params.first_air_date_gte = `${minYear}-01-01`;
    }

    if (maxYear) {
      params.first_air_date_lte = `${maxYear}-12-31`;
    }

    if (minRating) {
      params.vote_average_gte = minRating;
      params.vote_count_gte = 100;
    }

    const response = await tmdbApi.get('/discover/tv', { params });
    console.log('📺 TV shows API params:', params);
    console.log('📺 TV shows API response:', response.data.results?.length || 0, 'shows');
    return response.data;
  }

  // Rastgele film/dizi önerisi getir - sadece gerçek API
  static async getRandomSuggestion(
    includeMovies: boolean = true,
    includeTVShows: boolean = true,
    genreIds?: number[],
    minYear?: number,
    maxYear?: number,
    minRating?: number,
    excludeIds?: number[] // Önceden önerilen film IDs
  ): Promise<SpinResult | null> {
    console.log('🎬 getRandomSuggestion called with:', {
      includeMovies,
      includeTVShows,
      genreIds,
      minYear,
      maxYear,
      minRating,
      excludeIds: excludeIds?.length || 0,
      isApiConfigured,
      API_KEY: API_KEY ? 'Mevcut' : 'Yok',
      BASE_URL: BASE_URL ? 'Mevcut' : 'Yok'
    });

    try {
      console.log('🌐 Using real TMDB API...');
      const suggestions: SpinResult[] = [];

      // Rastgele sayfa seç (1-3 arası, daha düşük sayılar)
      const randomPage = Math.floor(Math.random() * 3) + 1;
      console.log('📄 Random page:', randomPage);

      const promises: Promise<SpinResult[]>[] = [];

      if (includeMovies) {
        console.log('🎬 Adding movies to search...');
        promises.push(
          this.discoverMovies(genreIds, minYear, maxYear, minRating, randomPage)
            .then(response => {
              console.log('🎬 Movies response:', response.results.length, 'movies found');
              return response.results.map(movie => ({
                id: movie.id,
                title: movie.title,
                type: 'movie' as const,
                overview: movie.overview,
                poster_path: movie.poster_path,
                backdrop_path: movie.backdrop_path,
                release_date: movie.release_date,
                vote_average: movie.vote_average,
                genres: movie.genres,
                runtime: movie.runtime,
                original_language: movie.original_language || 'en'
              }));
            })
            .catch(error => {
              console.error('❌ Error fetching movies:', error.response?.data || error.message);
              return [];
            })
        );
      }

      if (includeTVShows) {
        console.log('📺 Adding TV shows to search...');
        promises.push(
          this.discoverTVShows(genreIds, minYear, maxYear, minRating, randomPage)
            .then(response => {
              console.log('📺 TV shows response:', response.results.length, 'shows found');
              return response.results.map(show => ({
                id: show.id,
                title: show.name,
                type: 'tv' as const,
                overview: show.overview,
                poster_path: show.poster_path,
                backdrop_path: show.backdrop_path,
                first_air_date: show.first_air_date,
                vote_average: show.vote_average,
                genres: show.genres,
                episode_run_time: show.episode_run_time,
                original_language: show.original_language || 'en'
              }));
            })
            .catch(error => {
              console.error('❌ Error fetching TV shows:', error.response?.data || error.message);
              return [];
            })
        );
      }

      const results = await Promise.all(promises);
      results.forEach(result => suggestions.push(...result));

      console.log('📊 Total suggestions found:', suggestions.length);

      // Önceden önerilen filmleri filtrele
      let filteredSuggestions = suggestions;
      if (excludeIds && excludeIds.length > 0) {
        filteredSuggestions = suggestions.filter(s => !excludeIds.includes(s.id));
        console.log('🚫 Filtered out recent suggestions. Remaining:', filteredSuggestions.length);
      }

      if (filteredSuggestions.length === 0) {
        console.warn('⚠️ All suggestions were recent. Using original list.');
        filteredSuggestions = suggestions;
      }

      // Eğer hala sonuç yoksa, basit parametrelerle tekrar dene
      if (filteredSuggestions.length === 0) {
        console.warn('🔄 No results with filters. Trying simple search...');
        
        const fallbackPromises: Promise<SpinResult[]>[] = [];
        
        if (includeMovies) {
          fallbackPromises.push(
            this.discoverMovies(undefined, undefined, undefined, undefined, 1)
              .then(response => {
                console.log('🎬 Fallback movies:', response.results.length);
                return response.results.map(movie => ({
                  id: movie.id,
                  title: movie.title,
                  type: 'movie' as const,
                  overview: movie.overview,
                  poster_path: movie.poster_path,
                  backdrop_path: movie.backdrop_path,
                  release_date: movie.release_date,
                  vote_average: movie.vote_average,
                  genres: movie.genres,
                  runtime: movie.runtime,
                  original_language: movie.original_language || 'en'
                }));
              })
              .catch(error => {
                console.error('❌ Fallback movies error:', error.response?.data || error.message);
                return [];
              })
          );
        }
        
        if (includeTVShows) {
          fallbackPromises.push(
            this.discoverTVShows(undefined, undefined, undefined, undefined, 1)
              .then(response => {
                console.log('📺 Fallback TV shows:', response.results.length);
                return response.results.map(show => ({
                  id: show.id,
                  title: show.name,
                  type: 'tv' as const,
                  overview: show.overview,
                  poster_path: show.poster_path,
                  backdrop_path: show.backdrop_path,
                  first_air_date: show.first_air_date,
                  vote_average: show.vote_average,
                  genres: show.genres,
                  episode_run_time: show.episode_run_time,
                  original_language: show.original_language || 'en'
                }));
              })
              .catch(error => {
                console.error('❌ Fallback TV shows error:', error.response?.data || error.message);
                return [];
              })
          );
        }
        
        const fallbackResults = await Promise.all(fallbackPromises);
        fallbackResults.forEach(result => filteredSuggestions.push(...result));
        console.log('🔄 Fallback total suggestions:', filteredSuggestions.length);
      }

      if (filteredSuggestions.length === 0) {
        console.error('❌ No API results found');
        return null;
      }

      // Rastgele bir öneri seç
      const randomIndex = Math.floor(Math.random() * filteredSuggestions.length);
      const selected = filteredSuggestions[randomIndex];
      console.log('🎯 Selected suggestion:', selected.title);

      // Detaylı bilgileri getir
      console.log('📊 Detaylı bilgiler getiriliyor...');
      try {
        let detailedInfo;
        if (selected.type === 'movie') {
          detailedInfo = await this.getMovieDetails(selected.id);
        } else {
          detailedInfo = await this.getTVDetails(selected.id);
        }

        if (detailedInfo) {
          // Detaylı bilgileri selected objesine ekle
          const enrichedResult: SpinResult = {
            ...selected,
            genres: detailedInfo.genres || selected.genres,
            cast: detailedInfo.cast || [],
            production_companies: detailedInfo.production_companies,
            networks: detailedInfo.networks,
            created_by: detailedInfo.created_by,
            number_of_episodes: detailedInfo.number_of_episodes,
            number_of_seasons: detailedInfo.number_of_seasons,
            runtime: detailedInfo.runtime,
            status: detailedInfo.status,
            vote_count: detailedInfo.vote_count
          };
          
          console.log('✅ Detaylı bilgiler eklendi:', enrichedResult.cast?.length, 'oyuncu');
          return enrichedResult;
        }
      } catch (detailError) {
        console.log('⚠️ Detay bilgisi alınamadı, temel bilgilerle devam ediliyor:', detailError);
      }

      return selected;

    } catch (error) {
      console.error('❌ API Error:', error);
      return null;
    }
  }
}
