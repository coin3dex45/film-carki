interface UserStats {
  totalSpins: number;
  totalMovieSuggestions: number;
  totalTVSuggestions: number;
  favoriteGenres: { [genreId: number]: number };
  monthlyStats: { [month: string]: number };
  averageRating: number;
  lastSpinDate: string;
  streakDays: number;
}

interface DetailedSuggestion {
  id: number;
  title: string;
  type: 'movie' | 'tv';
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  genres?: { id: number; name: string }[];
  runtime?: number;
  episode_run_time?: number[];
  suggested_at: string;
  user_rating?: number; // 1-10 arası kullanıcı puanı
  watched?: boolean;
  favorite?: boolean;
  notes?: string;
}

export class UserStatsService {
  private static readonly STATS_KEY = 'film-carki-user-stats';
  private static readonly DETAILED_SUGGESTIONS_KEY = 'film-carki-detailed-suggestions';

  // İstatistikleri getir
  static getUserStats(): UserStats {
    try {
      const saved = localStorage.getItem(this.STATS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading user stats:', error);
    }

    return {
      totalSpins: 0,
      totalMovieSuggestions: 0,
      totalTVSuggestions: 0,
      favoriteGenres: {},
      monthlyStats: {},
      averageRating: 0,
      lastSpinDate: '',
      streakDays: 0
    };
  }

  // İstatistikleri kaydet
  static saveUserStats(stats: UserStats): void {
    try {
      localStorage.setItem(this.STATS_KEY, JSON.stringify(stats));
    } catch (error) {
      console.error('Error saving user stats:', error);
    }
  }

  // Detaylı önerileri getir
  static getDetailedSuggestions(): DetailedSuggestion[] {
    try {
      const saved = localStorage.getItem(this.DETAILED_SUGGESTIONS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading detailed suggestions:', error);
    }
    return [];
  }

  // Detaylı öneriyi kaydet
  static saveDetailedSuggestion(suggestion: DetailedSuggestion): void {
    try {
      const suggestions = this.getDetailedSuggestions();
      
      // Aynı film/dizi varsa güncelle, yoksa ekle
      const existingIndex = suggestions.findIndex(s => s.id === suggestion.id && s.type === suggestion.type);
      if (existingIndex !== -1) {
        suggestions[existingIndex] = { ...suggestions[existingIndex], ...suggestion };
      } else {
        suggestions.unshift(suggestion); // En yeniler önce
      }

      // Son 200 öneriyi tut
      const limitedSuggestions = suggestions.slice(0, 200);
      localStorage.setItem(this.DETAILED_SUGGESTIONS_KEY, JSON.stringify(limitedSuggestions));
    } catch (error) {
      console.error('Error saving detailed suggestion:', error);
    }
  }

  // Yeni spin kaydı
  static recordSpin(suggestion: DetailedSuggestion): void {
    const stats = this.getUserStats();
    
    // Temel istatistikler
    stats.totalSpins++;
    if (suggestion.type === 'movie') {
      stats.totalMovieSuggestions++;
    } else {
      stats.totalTVSuggestions++;
    }

    // Tür istatistikleri
    if (suggestion.genres) {
      suggestion.genres.forEach(genre => {
        stats.favoriteGenres[genre.id] = (stats.favoriteGenres[genre.id] || 0) + 1;
      });
    }

    // Aylık istatistikler
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    stats.monthlyStats[currentMonth] = (stats.monthlyStats[currentMonth] || 0) + 1;

    // Streak hesaplama
    const today = new Date().toISOString().slice(0, 10);
    const lastSpinDate = stats.lastSpinDate;
    
    if (lastSpinDate) {
      const lastDate = new Date(lastSpinDate);
      const todayDate = new Date(today);
      const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        stats.streakDays++;
      } else if (diffDays > 1) {
        stats.streakDays = 1;
      }
      // diffDays === 0 ise aynı gün, streak korunur
    } else {
      stats.streakDays = 1;
    }
    
    stats.lastSpinDate = today;

    this.saveUserStats(stats);
    this.saveDetailedSuggestion(suggestion);
  }

  // Kullanıcı puanı güncelle
  static updateUserRating(suggestionId: number, type: 'movie' | 'tv', rating: number): void {
    const suggestions = this.getDetailedSuggestions();
    const suggestion = suggestions.find(s => s.id === suggestionId && s.type === type);
    
    if (suggestion) {
      suggestion.user_rating = rating;
      this.saveDetailedSuggestion(suggestion);
      
      // Ortalama puanı güncelle
      this.updateAverageRating();
    }
  }

  // İzlendi olarak işaretle
  static markAsWatched(suggestionId: number, type: 'movie' | 'tv', watched: boolean = true): void {
    const suggestions = this.getDetailedSuggestions();
    const suggestion = suggestions.find(s => s.id === suggestionId && s.type === type);
    
    if (suggestion) {
      suggestion.watched = watched;
      this.saveDetailedSuggestion(suggestion);
    }
  }

  // Favorilere ekle/çıkar
  static toggleFavorite(suggestionId: number, type: 'movie' | 'tv'): void {
    const suggestions = this.getDetailedSuggestions();
    const suggestion = suggestions.find(s => s.id === suggestionId && s.type === type);
    
    if (suggestion) {
      suggestion.favorite = !suggestion.favorite;
      this.saveDetailedSuggestion(suggestion);
    }
  }

  // Not ekle
  static addNote(suggestionId: number, type: 'movie' | 'tv', note: string): void {
    const suggestions = this.getDetailedSuggestions();
    const suggestion = suggestions.find(s => s.id === suggestionId && s.type === type);
    
    if (suggestion) {
      suggestion.notes = note;
      this.saveDetailedSuggestion(suggestion);
    }
  }

  // Ortalama puanı güncelle
  private static updateAverageRating(): void {
    const suggestions = this.getDetailedSuggestions();
    const ratedSuggestions = suggestions.filter(s => s.user_rating);
    
    if (ratedSuggestions.length > 0) {
      const total = ratedSuggestions.reduce((sum, s) => sum + (s.user_rating || 0), 0);
      const average = total / ratedSuggestions.length;
      
      const stats = this.getUserStats();
      stats.averageRating = Math.round(average * 10) / 10; // 1 ondalık
      this.saveUserStats(stats);
    }
  }

  // En çok tercih edilen türleri getir
  static getTopGenres(limit: number = 5): Array<{ genreId: number; count: number }> {
    const stats = this.getUserStats();
    return Object.entries(stats.favoriteGenres)
      .map(([genreId, count]) => ({ genreId: parseInt(genreId), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  // Aylık aktivite getir
  static getMonthlyActivity(): Array<{ month: string; spins: number }> {
    const stats = this.getUserStats();
    return Object.entries(stats.monthlyStats)
      .map(([month, spins]) => ({ month, spins }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }

  // Favori önerileri getir
  static getFavorites(): DetailedSuggestion[] {
    return this.getDetailedSuggestions().filter(s => s.favorite);
  }

  // İzlenen önerileri getir
  static getWatched(): DetailedSuggestion[] {
    return this.getDetailedSuggestions().filter(s => s.watched);
  }

  // Tüm verileri temizle
  static clearAllData(): void {
    localStorage.removeItem(this.STATS_KEY);
    localStorage.removeItem(this.DETAILED_SUGGESTIONS_KEY);
  }

  // Export data for backup
  static exportData(): string {
    const stats = this.getUserStats();
    const suggestions = this.getDetailedSuggestions();
    return JSON.stringify({ stats, suggestions, exportDate: new Date().toISOString() }, null, 2);
  }

  // Import data from backup
  static importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      if (data.stats && data.suggestions) {
        this.saveUserStats(data.stats);
        localStorage.setItem(this.DETAILED_SUGGESTIONS_KEY, JSON.stringify(data.suggestions));
        return true;
      }
    } catch (error) {
      console.error('Error importing data:', error);
    }
    return false;
  }
}
