'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Film, Tv, Star, Calendar, Filter } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/core/config/ThemeContext';
import { useToast } from '@/shared/components/ui/Toast';

// Hooks
import { useMovieWheelState } from '@/hooks/useMovieWheelState';

// Components
import { MovieWheel } from '@/components/wheel/MovieWheel';
import { SimpleMovieCard } from '@/components/movie/SimpleMovieCard';
import { ApiWarning } from '@/components/ui/ApiWarning';
import { GlassCard, Button } from '@/components/ui/GlassCard';
import { Header } from '@/components/ui/Header';
import { NotificationsModal } from '@/components/ui/NotificationsModal';

// Services
import { MovieService } from '@/services/movieService';
import { WheelSoundService } from '@/services/wheelSoundService';
import { NotificationService, type Notification } from '@/services/notificationService';

export default function Home() {
  const resultRef = useRef<HTMLDivElement>(null);
  const { data: session } = useSession();
  const { theme } = useTheme();

  // State management
  const movieWheelData = useMovieWheelState();
  const { state, actions, isApiConfigured } = movieWheelData;

  // Notifications state
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [notificationsCount, setNotificationsCount] = useState(0)
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] = useState(false)

  // Load notifications
  useEffect(() => {
    if (session?.user?.id) {
      loadNotifications()
    }
  }, [session])

  const loadNotifications = async () => {
    try {
      const { notifications, unreadCount } = await NotificationService.getNotifications()
      setNotifications(notifications)
      setNotificationsCount(unreadCount)
    } catch (error) {
      console.error('Bildirimler yüklenirken hata:', error)
    }
  }

  const handleMarkNotificationAsRead = async (id: string) => {
    const success = await NotificationService.markAsRead(id)
    if (success) {
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      )
      setNotificationsCount(prev => Math.max(0, prev - 1))
    }
  }

  const handleMarkAllNotificationsAsRead = async () => {
    const success = await NotificationService.markAllAsRead()
    if (success) {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      setNotificationsCount(0)
    }
  }

  const handleDeleteNotification = async (id: string) => {
    const success = await NotificationService.deleteNotification(id)
    if (success) {
      const notification = notifications.find(n => n.id === id)
      setNotifications(prev => prev.filter(n => n.id !== id))
      if (notification && !notification.read) {
        setNotificationsCount(prev => Math.max(0, prev - 1))
      }
    }
  }

  const handleSpin = async () => {
    if (state.isSpinning) return;

    try {
      console.log('🎯 Çark dönmeye başlıyor...');
      console.log('🔧 State kontrolü:', {
        includeMovies: state.includeMovies,
        includeTVShows: state.includeTVShows,
        selectedGenres: state.selectedGenres,
        yearRange: state.yearRange,
        minRating: state.minRating
      });
      
      actions.setIsSpinning(true);
      
      // Play spin sound
      try {
        await WheelSoundService.playSpinSound();
        console.log('🔊 Ses çalındı');
      } catch (soundError) {
        console.log('🔇 Ses hatası (normal):', soundError);
      }

      // Get movie recommendation
      console.log('🎬 ESKI SİSTEM: Film önerisi getiriliyor...');
      console.log('🔧 ESKI SİSTEM Parametreler:', {
        includeMovies: state.includeMovies,
        includeTVShows: state.includeTVShows,
        selectedGenres: state.selectedGenres,
        yearRange: state.yearRange,
        minRating: state.minRating
      });
      
      const movie = await MovieService.getRandomSuggestion(
        state.includeMovies,
        state.includeTVShows,
        state.selectedGenres.length > 0 ? state.selectedGenres : undefined,
        state.yearRange.min,
        state.yearRange.max,
        state.minRating
      );

      console.log('📽️ ESKI SİSTEM Getirilen film:', movie);

      // Simulate wheel spinning
      setTimeout(async () => {
        console.log('✅ Çark dönmeyi tamamladı, sonuç gösteriliyor');
        console.log('💾 setResult çağrılıyor:', movie);
        actions.setResult(movie);
        actions.setIsSpinning(false);
        
        // Verify state update
        console.log('🔍 State sonrası kontrol - result:', movie ? movie.title : 'null');
        
        // Play winner sound
        try {
          await WheelSoundService.playWinnerSound();
          console.log('🏆 Kazanma sesi çalındı');
        } catch (soundError) {
          console.log('🔇 Kazanma sesi hatası (normal):', soundError);
        }
        
        // Auto scroll to result
        setTimeout(() => {
          if (resultRef.current) {
            console.log('📜 Scroll yapılıyor...');
            resultRef.current.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'center' 
            });
          } else {
            console.log('❌ resultRef bulunamadı');
          }
        }, 500);
      }, 3000);

    } catch (error) {
      console.error('❌ ESKI SİSTEM Çark hatası:', error);
      actions.setIsSpinning(false);
      // setError yok, console'da gösterelim
      console.error('🚨 Film alınırken hata:', error);
    }
  };

  const handleNewSuggestion = () => {
    console.log('🔄 Yeni öneri isteniyor...');
    handleSpin();
  };

  console.log('🔧 State Debug:', {
    result: state.result,
    genres: state.genres,
    includeMovies: state.includeMovies,
    includeTVShows: state.includeTVShows,
    selectedGenres: state.selectedGenres,
    yearRange: state.yearRange,
    minRating: state.minRating
  });

  if (!isApiConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-6 rounded-lg">
          <p>TMDB API anahtarı yapılandırılmamış!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      <div className="relative z-10">
        
        {/* Header */}
        <Header 
          notificationsCount={notificationsCount}
          onNotificationsClick={() => setIsNotificationsModalOpen(true)}
        />
        
        {/* Ana Container */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              🎬 Film Çarkı
            </h1>
            <p className="text-white/80 text-lg">
              Çarkı çevir, rastgele film ve dizi önerisi al!
            </p>
          </div>

          {/* İki Kolonlu Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Sol Kolon - Filtreler (Sabit) */}
            <div className="lg:col-span-1">
              <GlassCard className="p-6 sticky top-6">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                  <Settings size={20} />
                  Filtreler
                </h2>
                
                {/* İçerik Türü */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <Film size={18} />
                    İçerik Türü
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => actions.setIncludeMovies(!state.includeMovies)}
                      className={`p-3 rounded-xl border-2 transition-all duration-300 flex items-center gap-3 ${
                        state.includeMovies 
                          ? 'bg-blue-500/20 border-blue-400 text-blue-200' 
                          : 'bg-white/5 border-white/20 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      <Film size={20} />
                      <span className="font-medium">Filmler</span>
                      {state.includeMovies && (
                        <div className="w-2 h-2 bg-blue-400 rounded-full ml-auto"></div>
                      )}
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => actions.setIncludeTVShows(!state.includeTVShows)}
                      className={`p-3 rounded-xl border-2 transition-all duration-300 flex items-center gap-3 ${
                        state.includeTVShows 
                          ? 'bg-purple-500/20 border-purple-400 text-purple-200' 
                          : 'bg-white/5 border-white/20 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      <Tv size={20} />
                      <span className="font-medium">Diziler</span>
                      {state.includeTVShows && (
                        <div className="w-2 h-2 bg-purple-400 rounded-full ml-auto"></div>
                      )}
                    </motion.button>
                  </div>
                </div>

                {/* Minimum Puan */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <Star size={18} />
                    Minimum IMDB Puanı
                  </h3>
                  <div className="bg-white/5 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-white/80">Puan:</span>
                      <span className="text-xl font-bold text-yellow-400">
                        {state.minRating.toFixed(1)} ⭐
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      step="0.5"
                      value={state.minRating}
                      onChange={(e) => actions.setMinRating(parseFloat(e.target.value))}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <div className="flex justify-between text-xs text-white/50 mt-2">
                      <span>0.0</span>
                      <span>5.0</span>
                      <span>10.0</span>
                    </div>
                  </div>
                </div>

                {/* Yıl Aralığı */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <Calendar size={18} />
                    Yıl Aralığı
                  </h3>
                  <div className="bg-white/5 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-white/80">Aralık:</span>
                      <span className="text-lg font-bold text-green-400">
                        {state.yearRange.min} - {state.yearRange.max}
                      </span>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm text-white/60 mb-2 block">Başlangıç</label>
                        <input
                          type="range"
                          min="1980"
                          max="2025"
                          value={state.yearRange.min}
                          onChange={(e) => actions.setYearRange({
                            min: parseInt(e.target.value),
                            max: state.yearRange.max
                          })}
                          className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm text-white/60 mb-2 block">Bitiş</label>
                        <input
                          type="range"
                          min="1980"
                          max="2025"
                          value={state.yearRange.max}
                          onChange={(e) => actions.setYearRange({
                            min: state.yearRange.min,
                            max: parseInt(e.target.value)
                          })}
                          className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Türler */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <Filter size={18} />
                    Türler ({state.selectedGenres.length})
                  </h3>
                  <div className="bg-white/5 rounded-xl p-4 max-h-48 overflow-y-auto">
                    <div className="grid grid-cols-1 gap-2">
                      {[...state.genres.movieGenres, ...state.genres.tvGenres]
                        .filter((genre, index, self) => 
                          index === self.findIndex(g => g.id === genre.id)
                        )
                        .map((genre) => (
                          <motion.button
                            key={genre.id}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              if (state.selectedGenres.includes(genre.id)) {
                                actions.setSelectedGenres(
                                  state.selectedGenres.filter(id => id !== genre.id)
                                );
                              } else {
                                actions.setSelectedGenres([...state.selectedGenres, genre.id]);
                              }
                            }}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 text-left ${
                              state.selectedGenres.includes(genre.id)
                                ? 'bg-orange-500/20 border border-orange-400 text-orange-200'
                                : 'bg-white/5 border border-white/10 text-white/70 hover:bg-white/10'
                            }`}
                          >
                            {genre.name}
                          </motion.button>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Reset Butonu */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    actions.setSelectedGenres([]);
                    actions.setYearRange({ min: 1980, max: 2025 });
                    actions.setMinRating(0);
                    actions.setIncludeMovies(true);
                    actions.setIncludeTVShows(true);
                  }}
                  className="w-full py-3 px-4 bg-red-500/20 border border-red-500/50 text-red-200 rounded-lg hover:bg-red-500/30 transition-all duration-200 font-medium"
                >
                  🔄 Sıfırla
                </motion.button>
              </GlassCard>
            </div>

            {/* Sağ Kolon - Çark ve Sonuç */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Movie Wheel */}
              <div className="flex justify-center">
                <div className="w-full max-w-md">
                  <MovieWheel
                    isSpinning={state.isSpinning}
                    onSpin={handleSpin}
                    disabled={false}
                  />
                </div>
              </div>

              {/* Loading State */}
              <AnimatePresence>
                {state.isSpinning && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center"
                  >
                    <GlassCard className="p-6">
                      <div className="flex items-center justify-center space-x-2">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                        <span className="text-white">Film aranıyor...</span>
                      </div>
                    </GlassCard>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Film Öneri Kartı - EN ÖNEMLİ BÖLÜM */}
              {(() => {
                console.log('🎬 Film kartı render kontrolü:', {
                  hasResult: !!state.result,
                  result: state.result
                });
                return state.result ? (
                  <motion.div 
                    ref={resultRef}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                    className="w-full"
                  >
                    <div className="text-center mb-4">
                      <h2 className="text-2xl font-bold text-white">🎯 Öneriniz Hazır!</h2>
                    </div>
                    <SimpleMovieCard
                      movie={state.result as any}
                    />
                    
                    {/* Yeni Öneri Butonu */}
                    <div className="text-center mt-6">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleNewSuggestion}
                        disabled={state.isSpinning}
                        className="px-8 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white font-bold rounded-xl hover:from-green-600 hover:to-blue-600 transition-all duration-300 disabled:opacity-50"
                      >
                        🎲 Yeni Öneri Al
                      </motion.button>
                    </div>
                  </motion.div>
                ) : null;
              })()}

              {/* Error State */}
              {state.error && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center"
                >
                  <GlassCard className="p-6 border-red-500/30 bg-red-500/5">
                    <p className="text-red-400">{state.error}</p>
                    <Button
                      onClick={handleSpin}
                      className="mt-4"
                    >
                      Tekrar Dene
                    </Button>
                  </GlassCard>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Notifications Modal */}
      <NotificationsModal
        isOpen={isNotificationsModalOpen}
        onClose={() => setIsNotificationsModalOpen(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkNotificationAsRead}
        onMarkAllAsRead={handleMarkAllNotificationsAsRead}
        onDeleteNotification={handleDeleteNotification}
      />
    </div>
  );
}
