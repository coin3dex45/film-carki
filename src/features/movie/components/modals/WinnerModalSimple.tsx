'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Calendar, RotateCcw } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { useSession } from 'next-auth/react';
import { SendToFriendsModal } from '@/features/social/components/SendToFriendsModal';
import type { SpinResult } from '@/core/types/movie';

interface WinnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  movie: SpinResult | null;
  onNewSuggestion: () => void;
}

export const WinnerModal: React.FC<WinnerModalProps> = ({ 
  isOpen, 
  onClose, 
  movie, 
  onNewSuggestion 
}) => {
  const { theme } = useTheme();
  const { data: session } = useSession();
  const [showSendModal, setShowSendModal] = useState(false);

  console.log('🎬 WinnerModal render - DEBUG:', {
    isOpen,
    hasMovie: !!movie,
    movieTitle: movie?.title || 'YOK'
  });

  if (!movie) {
    console.log('❌ WinnerModal: Movie null, render edilmiyor');
    return null;
  }

  const getImageUrl = (path: string | null) => {
    if (!path) return '/placeholder-movie.jpg';
    return `https://image.tmdb.org/t/p/w500${path}`;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Tarih bilinmiyor';
    return new Date(dateString).getFullYear();
  };

  const formatRuntime = (runtime?: number) => {
    if (!runtime) return 'Bilinmiyor';
    const hours = Math.floor(runtime / 60);
    const minutes = runtime % 60;
    return hours > 0 ? `${hours}s ${minutes}dk` : `${minutes}dk`;
  };

  const getLanguageName = (code: string) => {
    const languages: { [key: string]: string } = {
      'en': 'İngilizce',
      'tr': 'Türkçe',
      'es': 'İspanyolca',
      'fr': 'Fransızca',
      'de': 'Almanca',
      'it': 'İtalyanca',
      'ja': 'Japonca',
      'ko': 'Korece',
      'zh': 'Çince',
      'ru': 'Rusça',
      'pt': 'Portekizce',
      'ar': 'Arapça'
    };
    return languages[code] || code.toUpperCase();
  };

  const shareOnTwitter = () => {
    const text = `Film Çarkı'ndan önerim: ${movie.title} ⭐${movie.vote_average?.toFixed(1)} #FilmÇarkı #FilmÖnerisi`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const shareOnFacebook = () => {
    const text = `Film Çarkı'ndan harika bir öneri: ${movie.title}!`;
    const url = `https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const shareOnWhatsApp = () => {
    const text = `🎬 Film Çarkı'ndan öneri: *${movie.title}*\n⭐ Puan: ${movie.vote_average?.toFixed(1)}\n📝 ${movie.overview?.substring(0, 100)}...`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const copyToClipboard = async () => {
    const text = `🎬 Film Çarkı Önerisi: ${movie.title}\n⭐ Puan: ${movie.vote_average?.toFixed(1)}\n📝 ${movie.overview}`;
    try {
      await navigator.clipboard.writeText(text);
      alert('Öneri panoya kopyalandı!');
    } catch (err) {
      console.error('Kopyalama hatası:', err);
    }
  };

  return (
    <React.Fragment>
      <AnimatePresence>
      {isOpen && (
        <motion.div
          key="winner-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 50 }}
            transition={{ type: "spring", damping: 25, stiffness: 500 }}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`${theme.colors.background.card} rounded-2xl shadow-2xl overflow-hidden border ${theme.colors.border.main}`}>
              {/* Header */}
              <div className="relative h-64 overflow-hidden">
                {movie.backdrop_path && (
                  <img
                    src={getImageUrl(movie.backdrop_path)}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                
                {/* Kapatma Butonu */}
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors z-10"
                >
                  <X className="w-6 h-6 text-white" />
                </button>

                {/* Başlık */}
                <div className="absolute bottom-4 left-6 right-6">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-3 py-1 bg-purple-600/90 rounded-full text-white text-sm font-semibold">
                      {movie.type === 'movie' ? '🎬 Film' : '📺 Dizi'}
                    </span>
                    <div className="flex items-center gap-1 px-3 py-1 bg-yellow-500/90 rounded-full">
                      <Star className="w-4 h-4 text-white fill-current" />
                      <span className="text-white text-sm font-bold">
                        {movie.vote_average?.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                    🎉 {movie.title}
                  </h1>
                  <p className="text-white/80 text-lg">
                    Çark dönüşü tamamlandı, işte size özel öneri!
                  </p>
                </div>
              </div>

              {/* İçerik */}
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Sol: Poster */}
                  <div className="lg:col-span-1">
                    <motion.img
                      src={getImageUrl(movie.poster_path)}
                      alt={movie.title}
                      className="w-full max-w-sm mx-auto rounded-xl shadow-lg"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/placeholder-movie.jpg';
                      }}
                    />
                  </div>

                  {/* Sağ: Detaylar */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Meta Bilgiler */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className={`p-3 ${theme.colors.background.card} rounded-lg`}>
                        <p className={`text-xs ${theme.colors.text.secondary} mb-1`}>Yapım Yılı</p>
                        <p className={`font-semibold ${theme.colors.text.primary}`}>
                          {formatDate(movie.release_date || movie.first_air_date || '')}
                        </p>
                      </div>
                      
                      <div className={`p-3 ${theme.colors.background.card} rounded-lg`}>
                        <p className={`text-xs ${theme.colors.text.secondary} mb-1`}>Dil</p>
                        <p className={`font-semibold ${theme.colors.text.primary}`}>
                          {getLanguageName(movie.original_language)}
                        </p>
                      </div>

                      {movie.runtime && (
                        <div className={`p-3 ${theme.colors.background.card} rounded-lg`}>
                          <p className={`text-xs ${theme.colors.text.secondary} mb-1`}>Süre</p>
                          <p className={`font-semibold ${theme.colors.text.primary}`}>
                            {formatRuntime(movie.runtime)}
                          </p>
                        </div>
                      )}

                      {movie.vote_count && (
                        <div className={`p-3 ${theme.colors.background.card} rounded-lg`}>
                          <p className={`text-xs ${theme.colors.text.secondary} mb-1`}>Oy Sayısı</p>
                          <p className={`font-semibold ${theme.colors.text.primary}`}>
                            {movie.vote_count.toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Türler */}
                    {movie.genres && movie.genres.length > 0 && (
                      <div>
                        <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>
                          🎭 Türler
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {movie.genres.map((genre, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30 rounded-full text-sm font-medium text-purple-300"
                            >
                              {genre.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Açıklama */}
                    {movie.overview && (
                      <div>
                        <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>
                          📋 Konu
                        </h3>
                        <p className={`${theme.colors.text.secondary} leading-relaxed`}>
                          {movie.overview}
                        </p>
                      </div>
                    )}

                    {/* Oyuncular */}
                    {movie.cast && movie.cast.length > 0 && (
                      <div>
                        <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>
                          🎭 Başrol Oyuncuları
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {movie.cast.slice(0, 6).map((actor, index) => (
                            <div key={index} className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-600 flex-shrink-0">
                                {actor.profile_path ? (
                                  <img
                                    src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                                    alt={actor.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-white">
                                    👤
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className={`font-medium ${theme.colors.text.primary} text-sm truncate`}>
                                  {actor.name}
                                </p>
                                <p className={`text-xs ${theme.colors.text.secondary} truncate`}>
                                  {actor.character}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Dizi İçin Ekstra Bilgiler */}
                    {movie.type === 'tv' && (
                      <div className="grid grid-cols-2 gap-4">
                        {movie.number_of_seasons && (
                          <div className={`p-3 ${theme.colors.background.card} rounded-lg`}>
                            <p className={`text-xs ${theme.colors.text.secondary} mb-1`}>Sezon Sayısı</p>
                            <p className={`font-semibold ${theme.colors.text.primary}`}>
                              {movie.number_of_seasons}
                            </p>
                          </div>
                        )}
                        {movie.number_of_episodes && (
                          <div className={`p-3 ${theme.colors.background.card} rounded-lg`}>
                            <p className={`text-xs ${theme.colors.text.secondary} mb-1`}>Toplam Bölüm</p>
                            <p className={`font-semibold ${theme.colors.text.primary}`}>
                              {movie.number_of_episodes}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Sosyal Paylaşım ve Aksiyon Butonları */}
                <div className="border-t border-gray-700/50 pt-6 mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Sosyal Medya Paylaşım */}
                    <div>
                      <h4 className={`text-sm font-semibold ${theme.colors.text.primary} mb-3`}>
                        📱 Sosyal Medyada Paylaş
                      </h4>
                      <div className="flex gap-2">
                        <button
                          onClick={shareOnTwitter}
                          className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                        >
                          🐦 Twitter
                        </button>
                        <button
                          onClick={shareOnFacebook}
                          className="flex items-center gap-2 px-3 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors text-sm"
                        >
                          📘 Facebook
                        </button>
                        <button
                          onClick={shareOnWhatsApp}
                          className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                        >
                          📱 WhatsApp
                        </button>
                        <button
                          onClick={copyToClipboard}
                          className="flex items-center gap-2 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                        >
                          📋 Kopyala
                        </button>
                      </div>
                    </div>

                    {/* Uygulama İçi Aksiyon */}
                    <div>
                      <h4 className={`text-sm font-semibold ${theme.colors.text.primary} mb-3`}>
                        🎬 Aksiyon
                      </h4>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            onNewSuggestion();
                            onClose();
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all font-medium text-sm"
                        >
                          🎲 Yeni Öneri
                        </button>
                        
                        {session && (
                          <button
                            onClick={() => setShowSendModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
                          >
                            👥 Arkadaşlara Gönder
                          </button>
                        )}
                        
                        <button
                          onClick={onClose}
                          className={`px-4 py-2 ${theme.colors.background.card} border ${theme.colors.border.main} rounded-lg ${theme.colors.text.primary} hover:bg-gray-500/10 transition-all font-medium text-sm`}
                        >
                          Kapat
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    
    {/* SendToFriendsModal - ayrı olarak render et */}
    {showSendModal && (
      <SendToFriendsModal
        isOpen={showSendModal}
        onClose={() => setShowSendModal(false)}
        movie={movie}
      />
    )}
    </React.Fragment>
  );
};

// WinnerModalWrapper'ı kaldır - kullanılmıyor
