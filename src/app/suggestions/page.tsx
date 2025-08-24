'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Calendar, Trash2, Share2, RotateCcw, Film, Tv, Clock } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { useSession } from 'next-auth/react';
import SuggestionHistoryService, { type SuggestionHistory } from '@/features/movie/services/suggestionHistoryService';
import { WinnerModal } from '@/features/movie/components/modals/WinnerModalSimple';
import type { SpinResult } from '@/core/types/movie';

export default function SuggestionsPage() {
  const { theme } = useTheme();
  const { data: session } = useSession();
  const [suggestions, setSuggestions] = useState<SuggestionHistory[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<SpinResult | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [stats, setStats] = useState<any>(null);

  // Önerileri yükle
  useEffect(() => {
    loadSuggestions();
  }, []);

  const loadSuggestions = () => {
    const historySuggestions = SuggestionHistoryService.getSuggestions();
    const historyStats = SuggestionHistoryService.getStats();
    setSuggestions(historySuggestions);
    setStats(historyStats);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Az önce';
    } else if (diffInHours < 24) {
      return `${diffInHours} saat önce`;
    } else if (diffInHours < 48) {
      return 'Dün';
    } else {
      return date.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }
  };

  const getImageUrl = (path: string | null) => {
    if (!path) return '/placeholder-movie.jpg';
    return `https://image.tmdb.org/t/p/w300${path}`;
  };

  const handleDelete = (suggestionId: string) => {
    if (confirm('Bu öneriyi silmek istediğinize emin misiniz?')) {
      SuggestionHistoryService.removeSuggestion(suggestionId);
      loadSuggestions();
    }
  };

  const handleClearAll = () => {
    if (confirm('Tüm önerileri silmek istediğinize emin misiniz? Bu işlem geri alınamaz.')) {
      SuggestionHistoryService.clearHistory();
      loadSuggestions();
    }
  };

  const handleViewMovie = (movie: SpinResult) => {
    setSelectedMovie(movie);
    setShowModal(true);
  };

  const shareMovie = (movie: SpinResult) => {
    const text = `Film Çarkı'ndan öneri: ${movie.title} ⭐${movie.vote_average?.toFixed(1)} #FilmÇarkı`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <div className={`min-h-screen ${theme.colors.background.main}`}>
        {/* İstatistikler */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          >
            <div className={`${theme.colors.background.card} rounded-xl p-4 border ${theme.colors.border.main}`}>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400 mb-1">
                  {stats.totalSuggestions}
                </div>
                <div className={`text-sm ${theme.colors.text.secondary}`}>
                  Toplam Öneri
                </div>
              </div>
            </div>

            <div className={`${theme.colors.background.card} rounded-xl p-4 border ${theme.colors.border.main}`}>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400 mb-1">
                  {stats.movieCount}
                </div>
                <div className={`text-sm ${theme.colors.text.secondary}`}>
                  🎬 Film
                </div>
              </div>
            </div>

            <div className={`${theme.colors.background.card} rounded-xl p-4 border ${theme.colors.border.main}`}>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400 mb-1">
                  {stats.tvCount}
                </div>
                <div className={`text-sm ${theme.colors.text.secondary}`}>
                  📺 Dizi
                </div>
              </div>
            </div>

            <div className={`${theme.colors.background.card} rounded-xl p-4 border ${theme.colors.border.main}`}>
              <div className="text-center">
                <div className="text-lg font-bold text-yellow-400 mb-1">
                  {stats.topGenres[0]?.[0] || 'N/A'}
                </div>
                <div className={`text-sm ${theme.colors.text.secondary}`}>
                  En Çok Tür
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Aksiyon Butonları */}
        {suggestions.length > 0 && (
          <div className="flex justify-between items-center mb-6">
            <div className={`text-sm ${theme.colors.text.secondary}`}>
              Toplam {suggestions.length} öneri
            </div>
            <button
              onClick={handleClearAll}
              className="flex items-center gap-2 px-4 py-2 bg-red-600/20 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-600/30 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Tümünü Sil
            </button>
          </div>
        )}

        {/* Öneriler Listesi */}
        {suggestions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="text-6xl mb-4">🎲</div>
            <h3 className={`text-xl font-semibold ${theme.colors.text.primary} mb-2`}>
              Henüz öneri almamışsınız
            </h3>
            <p className={`${theme.colors.text.secondary} mb-6`}>
              Film Çarkı'nı çevirerek ilk önerinizi alın!
            </p>
            <button
              onClick={() => window.location.href = '/'}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all"
            >
              Çarkı Çevir
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {suggestions.map((suggestion, index) => (
              <motion.div
                key={suggestion.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`${theme.colors.background.card} rounded-xl overflow-hidden border ${theme.colors.border.main} hover:scale-105 transition-all duration-300 group`}
              >
                {/* Poster */}
                <div className="relative aspect-[2/3] overflow-hidden">
                  <img
                    src={getImageUrl(suggestion.movie.poster_path)}
                    alt={suggestion.movie.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/placeholder-movie.jpg';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* Tür Badge */}
                  <div className="absolute top-3 left-3">
                    <span className="px-2 py-1 bg-purple-600/90 rounded-full text-white text-xs font-semibold flex items-center gap-1">
                      {suggestion.movie.type === 'movie' ? <Film className="w-3 h-3" /> : <Tv className="w-3 h-3" />}
                      {suggestion.movie.type === 'movie' ? 'Film' : 'Dizi'}
                    </span>
                  </div>

                  {/* Rating */}
                  <div className="absolute top-3 right-3">
                    <div className="flex items-center gap-1 px-2 py-1 bg-yellow-500/90 rounded-full">
                      <Star className="w-3 h-3 text-white fill-current" />
                      <span className="text-white text-xs font-bold">
                        {suggestion.movie.vote_average?.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  {/* Aksiyon Butonları */}
                  <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewMovie(suggestion.movie)}
                        className="flex-1 bg-purple-600/90 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-purple-700/90 transition-colors"
                      >
                        Detayları Gör
                      </button>
                      <button
                        onClick={() => shareMovie(suggestion.movie)}
                        className="p-2 bg-blue-600/90 text-white rounded-lg hover:bg-blue-700/90 transition-colors"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(suggestion.id)}
                        className="p-2 bg-red-600/90 text-white rounded-lg hover:bg-red-700/90 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* İçerik */}
                <div className="p-4">
                  <h3 className={`font-semibold ${theme.colors.text.primary} mb-2 line-clamp-2`}>
                    {suggestion.movie.title}
                  </h3>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className={`text-sm ${theme.colors.text.secondary}`}>
                      {formatDate(suggestion.timestamp)}
                    </span>
                  </div>

                  {suggestion.movie.overview && (
                    <p className={`text-sm ${theme.colors.text.secondary} line-clamp-3 mb-3`}>
                      {suggestion.movie.overview}
                    </p>
                  )}

                  {/* Türler */}
                  {suggestion.movie.genres && suggestion.movie.genres.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {suggestion.movie.genres.slice(0, 2).map((genre, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-purple-500/20 border border-purple-500/30 rounded text-xs text-purple-300"
                        >
                          {genre.name}
                        </span>
                      ))}
                      {suggestion.movie.genres.length > 2 && (
                        <span className="px-2 py-1 bg-gray-500/20 border border-gray-500/30 rounded text-xs text-gray-400">
                          +{suggestion.movie.genres.length - 2}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Winner Modal */}
        <WinnerModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          movie={selectedMovie}
          onNewSuggestion={() => {
            setShowModal(false);
            window.location.href = '/';
          }}
        />
    </div>
  );
}
