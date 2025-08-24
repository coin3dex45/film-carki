import { MediaLibraryItem } from '@prisma/client';

export interface MediaLibraryStats {
  totalMovies: number;
  totalTVShows: number;
  totalBooks: number;
  completedMovies: number;
  completedTVShows: number;
  completedBooks: number;
  planToWatch: number;
  currentlyReading: number;
}

export interface MediaLibraryFilters {
  type?: 'movie' | 'tv' | 'book' | 'all';
  status?: string;
  genre?: string;
  sortBy?: 'title' | 'dateAdded' | 'userRating' | 'releaseDate';
  sortOrder?: 'asc' | 'desc';
}

export interface AddToLibraryRequest {
  tmdbId: number;
  title: string;
  type: 'movie' | 'tv' | 'book';
  overview?: string;
  posterPath?: string;
  backdropPath?: string;
  releaseDate?: string;
  voteAverage?: number;
  genres?: string;
  status: 'watched' | 'reading' | 'completed' | 'plan_to_watch' | 'dropped';
  userRating?: number;
  // Kitap için ek bilgiler
  author?: string;
  isbn?: string;
  pageCount?: number;
}

export class MediaLibraryService {
  private static baseUrl = '/api/media-library';

  // Kullanıcının medya kütüphanesi istatistiklerini getir
  static async getStats(userId: string): Promise<MediaLibraryStats> {
    try {
      const response = await fetch(`${this.baseUrl}/stats?userId=${userId}`);
      if (!response.ok) throw new Error('İstatistikler yüklenemedi');
      return response.json();
    } catch (error) {
      console.error('Medya kütüphanesi istatistikleri hatası:', error);
      throw error;
    }
  }

  // Medya kütüphanesindeki öğeleri getir
  static async getLibraryItems(
    userId: string, 
    filters: MediaLibraryFilters = {}
  ): Promise<MediaLibraryItem[]> {
    try {
      const queryParams = new URLSearchParams({
        userId,
        ...Object.fromEntries(Object.entries(filters).map(([k, v]) => [k, String(v)]))
      });
      
      const response = await fetch(`${this.baseUrl}?${queryParams}`);
      if (!response.ok) throw new Error('Medya kütüphanesi yüklenemedi');
      return response.json();
    } catch (error) {
      console.error('Medya kütüphanesi yükleme hatası:', error);
      throw error;
    }
  }

  // Medya kütüphanesine öğe ekle
  static async addToLibrary(item: AddToLibraryRequest): Promise<MediaLibraryItem> {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });
      
      if (!response.ok) throw new Error('Medya kütüphanesine eklenemedi');
      return response.json();
    } catch (error) {
      console.error('Medya kütüphanesine ekleme hatası:', error);
      throw error;
    }
  }

  // Medya kütüphanesindeki öğeyi güncelle
  static async updateLibraryItem(
    itemId: string, 
    updates: Partial<AddToLibraryRequest>
  ): Promise<MediaLibraryItem> {
    try {
      const response = await fetch(`${this.baseUrl}/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      
      if (!response.ok) throw new Error('Medya kütüphanesi güncellenemedi');
      return response.json();
    } catch (error) {
      console.error('Medya kütüphanesi güncelleme hatası:', error);
      throw error;
    }
  }

  // Medya kütüphanesinden öğe sil
  static async removeFromLibrary(itemId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/${itemId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Medya kütüphanesinden silinemedi');
    } catch (error) {
      console.error('Medya kütüphanesinden silme hatası:', error);
      throw error;
    }
  }

  // Kullanıcının medya kütüphanesini getir
  static async getLibrary(userId: string, filters?: MediaLibraryFilters): Promise<MediaLibraryItem[]> {
    try {
      const params = new URLSearchParams();
      
      if (filters?.type && filters.type !== 'all') {
        params.append('type', filters.type);
      }
      if (filters?.status) {
        params.append('status', filters.status);
      }
      if (filters?.sortBy) {
        params.append('sortBy', filters.sortBy);
      }
      if (filters?.sortOrder) {
        params.append('sortOrder', filters.sortOrder);
      }

      const response = await fetch(`${this.baseUrl}?${params.toString()}`);
      if (!response.ok) throw new Error('Medya kütüphanesi yüklenemedi');
      
      const data = await response.json();
      return data.items || data; // API'den gelen veri formatına uygun
    } catch (error) {
      console.error('Medya kütüphanesi yükleme hatası:', error);
      throw error;
    }
  }

  // TMDB'de arama yap
  static async searchTMDB(query: string, type: 'movie' | 'tv' = 'movie') {
    try {
      const response = await fetch(`/api/search/tmdb?query=${encodeURIComponent(query)}&type=${type}`);
      if (!response.ok) throw new Error('Arama başarısız');
      return response.json();
    } catch (error) {
      console.error('TMDB arama hatası:', error);
      throw error;
    }
  }
}

// Kitaplar için Google Books API service'i
export class BookService {
  // Google Books API'den kitap ara
  static async searchBooks(query: string): Promise<any[]> {
    try {
      const response = await fetch(`/api/search/books?query=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error('Kitap arama başarısız');
      const data = await response.json();
      return data.items || [];
    } catch (error) {
      console.error('Kitap arama hatası:', error);
      throw error;
    }
  }

  // Google Books ID'den detay getir
  static async getBookDetails(bookId: string): Promise<any> {
    try {
      const response = await fetch(`/api/search/books/${bookId}`);
      if (!response.ok) throw new Error('Kitap detayları getirilemedi');
      return response.json();
    } catch (error) {
      console.error('Kitap detay hatası:', error);
      throw error;
    }
  }
}
