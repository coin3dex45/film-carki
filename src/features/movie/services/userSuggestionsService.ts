'use client';

import { SpinResult } from '@/core/types/movie';

interface UserSuggestion extends SpinResult {
  timestamp: number;
  userId: string;
}

const STORAGE_KEY = 'film-carki-user-suggestions';

export class UserSuggestionsService {
  // Kullanıcı ID'si oluştur veya al
  static getUserId(): string {
    if (typeof window === 'undefined') return '';
    
    let userId = localStorage.getItem('film-carki-user-id');
    if (!userId) {
      userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('film-carki-user-id', userId);
    }
    return userId;
  }

  // Öneri kaydet
  static saveSuggestion(suggestion: SpinResult): void {
    if (typeof window === 'undefined') return;

    const userId = this.getUserId();
    const userSuggestion: UserSuggestion = {
      ...suggestion,
      timestamp: Date.now(),
      userId
    };

    const existingSuggestions = this.getUserSuggestions();
    
    // Aynı film/dizi varsa eskisini çıkar
    const filteredSuggestions = existingSuggestions.filter(
      s => s.id !== suggestion.id || s.type !== suggestion.type
    );

    // Yeni öneriyi başa ekle
    const updatedSuggestions = [userSuggestion, ...filteredSuggestions];

    // Maksimum 50 öneri tut
    const limitedSuggestions = updatedSuggestions.slice(0, 50);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(limitedSuggestions));
  }

  // Kullanıcının önerilerini al
  static getUserSuggestions(): UserSuggestion[] {
    if (typeof window === 'undefined') return [];

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];

      const allSuggestions: UserSuggestion[] = JSON.parse(stored);
      const userId = this.getUserId();

      // Sadece bu kullanıcının önerilerini filtrele
      return allSuggestions.filter(s => s.userId === userId);
    } catch (error) {
      console.error('Öneriler yüklenirken hata:', error);
      return [];
    }
  }

  // Öneriyi sil
  static removeSuggestion(id: number, type: 'movie' | 'tv'): void {
    if (typeof window === 'undefined') return;

    const suggestions = this.getUserSuggestions();
    const filteredSuggestions = suggestions.filter(
      s => !(s.id === id && s.type === type)
    );

    const allSuggestions = this.getAllSuggestions();
    const userId = this.getUserId();
    
    // Diğer kullanıcıların önerilerini koru
    const otherUsersSuggestions = allSuggestions.filter(s => s.userId !== userId);
    const updatedAllSuggestions = [...otherUsersSuggestions, ...filteredSuggestions];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAllSuggestions));
  }

  // Tüm önerileri al (tüm kullanıcılar)
  static getAllSuggestions(): UserSuggestion[] {
    if (typeof window === 'undefined') return [];

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Tüm öneriler yüklenirken hata:', error);
      return [];
    }
  }

  // Kullanıcının tüm önerilerini temizle
  static clearUserSuggestions(): void {
    if (typeof window === 'undefined') return;

    const allSuggestions = this.getAllSuggestions();
    const userId = this.getUserId();
    
    // Diğer kullanıcıların önerilerini koru
    const otherUsersSuggestions = allSuggestions.filter(s => s.userId !== userId);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(otherUsersSuggestions));
  }

  // Önerileri tarihe göre sırala
  static getSortedUserSuggestions(sortBy: 'newest' | 'oldest' | 'rating' = 'newest'): UserSuggestion[] {
    const suggestions = this.getUserSuggestions();

    switch (sortBy) {
      case 'newest':
        return suggestions.sort((a, b) => b.timestamp - a.timestamp);
      case 'oldest':
        return suggestions.sort((a, b) => a.timestamp - b.timestamp);
      case 'rating':
        return suggestions.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
      default:
        return suggestions;
    }
  }

  // İstatistikler
  static getUserStats() {
    const suggestions = this.getUserSuggestions();
    const movies = suggestions.filter(s => s.type === 'movie');
    const tvShows = suggestions.filter(s => s.type === 'tv');
    
    const avgRating = suggestions.reduce((sum, s) => sum + (s.vote_average || 0), 0) / suggestions.length;
    
    return {
      total: suggestions.length,
      movies: movies.length,
      tvShows: tvShows.length,
      averageRating: isNaN(avgRating) ? 0 : avgRating,
      lastSuggestion: suggestions.length > 0 ? suggestions[0].timestamp : null
    };
  }
}
