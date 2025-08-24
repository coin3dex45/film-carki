'use client';

import type { SpinResult } from '@/core/types/movie';

// LocalStorage anahtarları
const HISTORY_KEY = 'film-carki-suggestions';
const MAX_HISTORY_SIZE = 100; // Maksimum öneri sayısı

export interface SuggestionHistory {
  id: string;
  movie: SpinResult;
  timestamp: number;
  filters?: {
    genres?: number[];
    yearRange?: { min: number; max: number };
    minRating?: number;
    includeMovies?: boolean;
    includeTVShows?: boolean;
  };
}

class SuggestionHistoryService {
  // Önerileri localStorage'dan al
  getSuggestions(): SuggestionHistory[] {
    try {
      if (typeof window === 'undefined') return [];
      
      const stored = localStorage.getItem(HISTORY_KEY);
      if (!stored) return [];
      
      const suggestions = JSON.parse(stored) as SuggestionHistory[];
      return suggestions.sort((a, b) => b.timestamp - a.timestamp); // En yeni önce
    } catch (error) {
      console.error('Öneri geçmişi yüklenirken hata:', error);
      return [];
    }
  }

  // Yeni öneri ekle
  addSuggestion(movie: SpinResult, filters?: any): SuggestionHistory {
    const suggestion: SuggestionHistory = {
      id: `${movie.id}-${Date.now()}`,
      movie,
      timestamp: Date.now(),
      filters
    };

    try {
      const currentSuggestions = this.getSuggestions();
      
      // Aynı filmi kontrol et (son 24 saat içinde)
      const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
      const recentSuggestion = currentSuggestions.find(s => 
        s.movie.id === movie.id && 
        s.timestamp > oneDayAgo
      );

      if (recentSuggestion) {
        console.log('Bu film son 24 saatte önerilmiş:', movie.title);
        // Aynı filmi tekrar önermiyoruz, mevcut kaydı güncelle
        recentSuggestion.timestamp = Date.now();
        this.saveSuggestions(currentSuggestions);
        return recentSuggestion;
      }

      // Yeni öneri ekle
      const updatedSuggestions = [suggestion, ...currentSuggestions];
      
      // Maksimum boyut kontrolü
      if (updatedSuggestions.length > MAX_HISTORY_SIZE) {
        updatedSuggestions.splice(MAX_HISTORY_SIZE);
      }

      this.saveSuggestions(updatedSuggestions);
      return suggestion;
    } catch (error) {
      console.error('Öneri kaydedilemedi:', error);
      return suggestion;
    }
  }

  // Önerileri localStorage'a kaydet
  private saveSuggestions(suggestions: SuggestionHistory[]): void {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(HISTORY_KEY, JSON.stringify(suggestions));
    } catch (error) {
      console.error('Öneriler kaydedilemedi:', error);
    }
  }

  // Tekrar öneri kontrolü - son kullanılan film IDs
  getRecentMovieIds(hoursAgo = 24): number[] {
    const suggestions = this.getSuggestions();
    const timeLimit = Date.now() - (hoursAgo * 60 * 60 * 1000);
    
    return suggestions
      .filter(s => s.timestamp > timeLimit)
      .map(s => s.movie.id);
  }

  // Belirli bir öneriyi sil
  removeSuggestion(suggestionId: string): void {
    try {
      const suggestions = this.getSuggestions();
      const filtered = suggestions.filter(s => s.id !== suggestionId);
      this.saveSuggestions(filtered);
    } catch (error) {
      console.error('Öneri silinemedi:', error);
    }
  }

  // Tüm geçmişi temizle
  clearHistory(): void {
    try {
      if (typeof window === 'undefined') return;
      localStorage.removeItem(HISTORY_KEY);
    } catch (error) {
      console.error('Geçmiş temizlenemedi:', error);
    }
  }

  // İstatistikler
  getStats() {
    const suggestions = this.getSuggestions();
    const totalSuggestions = suggestions.length;
    const movieCount = suggestions.filter(s => s.movie.type === 'movie').length;
    const tvCount = suggestions.filter(s => s.movie.type === 'tv').length;
    
    const genreCounts: { [key: string]: number } = {};
    suggestions.forEach(s => {
      if (s.movie.genres) {
        s.movie.genres.forEach(genre => {
          genreCounts[genre.name] = (genreCounts[genre.name] || 0) + 1;
        });
      }
    });

    const topGenres = Object.entries(genreCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);

    return {
      totalSuggestions,
      movieCount,
      tvCount,
      topGenres,
      firstSuggestion: suggestions[suggestions.length - 1]?.timestamp,
      lastSuggestion: suggestions[0]?.timestamp
    };
  }
}

export default new SuggestionHistoryService();
