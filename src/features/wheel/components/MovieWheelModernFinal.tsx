'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Film, Tv, Star, Calendar, Filter, X, Play, RotateCcw } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/core/config/ThemeContext';

// Components
import { GlassCard } from '@/shared/components/ui/GlassCard';
import { WinnerModal } from '@/features/movie/components/modals/WinnerModalSimple';

// Services
import { MovieService } from '@/features/movie/services/movieService';
import { WheelSoundService } from '@/features/wheel/services/wheelSoundService';
import SuggestionHistoryService from '@/features/movie/services/suggestionHistoryService';

// Types
import type { Movie, TVShow, Genre, SpinResult } from '@/core/types/movie';

// Modern Film Kartı Komponenti
interface ModernMovieCardProps {
  movie: SpinResult;
  onNewSuggestion: () => void;
}

const ModernMovieCard: React.FC<ModernMovieCardProps> = ({ movie, onNewSuggestion }) => {
  const { theme } = useTheme();
  
  const getImageUrl = (path: string | null) => {
    if (!path) return '/placeholder-movie.jpg';
    return `https://image.tmdb.org/t/p/w500${path}`;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Tarih bilinmiyor';
    return new Date(dateString).getFullYear();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 50 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full max-w-lg mx-auto"
    >
      <GlassCard className="overflow-hidden p-0 border-2 border-gradient-to-r from-purple-500/50 to-pink-500/50">
        {/* Film Posteri */}
        <div className="relative group">
          <img
            src={getImageUrl(movie.poster_path)}
            alt={movie.title}
            className="w-full h-96 object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder-movie.jpg';
            }}
          />
          
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* IMDB Puanı */}
          <motion.div 
            className="absolute top-4 right-4 bg-black/90 rounded-full px-3 py-2 flex items-center gap-2"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-white text-sm font-bold">
              {movie.vote_average?.toFixed(1) || 'N/A'}
            </span>
          </motion.div>

          {/* Tür Badge */}
          <motion.div 
            className="absolute top-4 left-4 px-3 py-1 bg-purple-600/90 rounded-full"
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <span className="text-white text-xs font-semibold uppercase">
              {movie.type === 'movie' ? '🎬 Film' : '📺 Dizi'}
            </span>
          </motion.div>
        </div>

        {/* Film Bilgileri */}
        <div className="p-6">
          <motion.h3 
            className={`text-2xl font-bold ${theme.colors.text.primary} mb-3 line-clamp-2`}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {movie.title}
          </motion.h3>
          
          <motion.div 
            className="flex items-center gap-4 mb-4"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className={`text-sm ${theme.colors.text.secondary}`}>
                {formatDate(movie.release_date || movie.first_air_date || '')}
              </span>
            </div>
          </motion.div>

          <motion.p 
            className={`${theme.colors.text.secondary} text-sm line-clamp-3 mb-6`}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            {movie.overview || 'Açıklama bulunmuyor.'}
          </motion.p>

          {/* Aksiyon Butonları */}
          <motion.div 
            className="flex gap-3"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <button
              onClick={onNewSuggestion}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 flex items-center justify-center gap-2 transform hover:scale-105"
            >
              <RotateCcw className="w-5 h-5" />
              Yeni Öneri
            </button>
          </motion.div>
        </div>
      </GlassCard>
    </motion.div>
  );
};

// Modern Çark Komponenti
interface ModernWheelProps {
  isSpinning: boolean;
  onSpin: () => void;
}

const ModernWheel: React.FC<ModernWheelProps> = ({ isSpinning, onSpin }) => {
  const { theme } = useTheme();
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, rotation: 0 });
  const [velocity, setVelocity] = useState(0);
  const wheelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isSpinning) {
      const finalRotation = rotation + 1800 + Math.random() * 1800; // 5-10 tur
      setRotation(finalRotation);
    }
  }, [isSpinning]);

  // Mouse ve Touch event handlers
  const handleStart = (clientX: number, clientY: number) => {
    if (isSpinning) return;
    
    setIsDragging(true);
    const rect = wheelRef.current?.getBoundingClientRect();
    if (rect) {
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      setDragStart({ 
        x: clientX - centerX, 
        y: clientY - centerY, 
        rotation 
      });
    }
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging || isSpinning) return;
    
    const rect = wheelRef.current?.getBoundingClientRect();
    if (rect) {
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const currentAngle = Math.atan2(clientY - centerY, clientX - centerX);
      const startAngle = Math.atan2(dragStart.y, dragStart.x);
      
      const angleDiff = (currentAngle - startAngle) * (180 / Math.PI);
      const newRotation = dragStart.rotation + angleDiff;
      
      setRotation(newRotation);
      setVelocity(angleDiff * 0.1); // Hız hesapla
    }
  };

  const handleEnd = () => {
    if (!isDragging) return;
    
    setIsDragging(false);
    
    // Eğer yeterli hız varsa çarkı çevir
    if (Math.abs(velocity) > 5) {
      console.log('🎯 İnteraktif çevirme ile spin başlatıldı! Hız:', velocity);
      onSpin();
    }
  };

  // Mouse Events
  const handleMouseDown = (e: React.MouseEvent) => {
    handleStart(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleMove(e.clientX, e.clientY);
  };

  const handleMouseUp = () => {
    handleEnd();
  };

  // Touch Events
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleStart(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleMove(touch.clientX, touch.clientY);
  };

  const handleTouchEnd = () => {
    handleEnd();
  };

  // Global mouse events
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        handleMove(e.clientX, e.clientY);
      }
    };

    const handleGlobalMouseUp = () => {
      if (isDragging) {
        handleEnd();
      }
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, velocity]);

  const wheelItems = [
    { icon: '🎬', label: 'Aksiyon' },
    { icon: '💕', label: 'Romantik' },
    { icon: '😂', label: 'Komedi' },
    { icon: '😱', label: 'Korku' },
    { icon: '🚀', label: 'Bilim Kurgu' },
    { icon: '🎭', label: 'Drama' },
    { icon: '⚔️', label: 'Savaş' },
    { icon: '🕵️', label: 'Gerilim' },
  ];

  return (
    <div className="relative flex flex-col items-center">
      {/* Etkileşim İpucu */}
      {!isSpinning && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-white/60 mb-4 text-sm"
        >
          💡 Çarkı mouse ile sürükleyerek veya dokunarak çevirebilirsiniz!
        </motion.p>
      )}

      {/* Çark */}
      <motion.div
        ref={wheelRef}
        className={`relative w-80 h-80 rounded-full shadow-2xl cursor-pointer ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${isSpinning ? 'pointer-events-none' : ''}`}
        style={{
          background: `conic-gradient(
            from 0deg,
            #ff6b6b 0deg,
            #4ecdc4 45deg,
            #45b7d1 90deg,
            #f7ca18 135deg,
            #e17055 180deg,
            #a29bfe 225deg,
            #fd79a8 270deg,
            #00cec9 315deg,
            #ff6b6b 360deg
          )`,
        }}
        animate={{ rotate: rotation }}
        transition={{ 
          duration: isSpinning ? 4 : 0,
          ease: isSpinning ? [0.25, 0.1, 0.25, 1] : "linear"
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        whileHover={!isSpinning ? { scale: 1.05 } : {}}
        whileTap={!isSpinning ? { scale: 0.95 } : {}}
      >
        {/* İç Daire */}
        <div className="absolute inset-4 rounded-full bg-gray-900/90 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center">
            <Film className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Çark Öğeleri */}
        {wheelItems.map((item, index) => {
          const angle = (index * 45) - 22.5; // 8 eşit parça
          const radian = (angle * Math.PI) / 180;
          const radius = 120;
          const x = Math.cos(radian) * radius;
          const y = Math.sin(radian) * radius;

          return (
            <div
              key={index}
              className="absolute w-12 h-12 flex flex-col items-center justify-center text-white transform -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `calc(50% + ${x}px)`,
                top: `calc(50% + ${y}px)`,
                transform: `translate(-50%, -50%) rotate(${-rotation}deg)`,
              }}
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="text-xs font-semibold mt-1">{item.label}</span>
            </div>
          );
        })}
      </motion.div>

      {/* İbre */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 z-10">
        <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-b-[30px] border-l-transparent border-r-transparent border-b-red-500 drop-shadow-lg" />
      </div>

      {/* Spin Butonu */}
      <motion.button
        onClick={onSpin}
        disabled={isSpinning}
        className={`mt-8 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-lg rounded-2xl shadow-2xl transition-all duration-300 flex items-center gap-3 ${
          isSpinning ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 hover:shadow-purple-500/25'
        }`}
        whileHover={!isSpinning ? { scale: 1.05 } : {}}
        whileTap={!isSpinning ? { scale: 0.95 } : {}}
      >
        <Play className="w-6 h-6" />
        {isSpinning ? 'Çark Dönüyor...' : 'Çarkı Çevir!'}
      </motion.button>
    </div>
  );
};

// Filtre Modal Komponenti
interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  movieGenres: Genre[];
  tvGenres: Genre[];
  selectedGenres: number[];
  setSelectedGenres: (genres: number[]) => void;
  includeMovies: boolean;
  setIncludeMovies: (include: boolean) => void;
  includeTVShows: boolean;
  setIncludeTVShows: (include: boolean) => void;
  yearRange: { min: number; max: number };
  setYearRange: (range: { min: number; max: number }) => void;
  minRating: number;
  setMinRating: (rating: number) => void;
  onReset: () => void;
}

const FilterModal: React.FC<FilterModalProps> = ({
  isOpen,
  onClose,
  movieGenres,
  tvGenres,
  selectedGenres,
  setSelectedGenres,
  includeMovies,
  setIncludeMovies,
  includeTVShows,
  setIncludeTVShows,
  yearRange,
  setYearRange,
  minRating,
  setMinRating,
  onReset,
}) => {
  const { theme } = useTheme();

  const allGenres = [...movieGenres, ...tvGenres]
    .filter((genre, index, self) => 
      index === self.findIndex((g) => g.id === genre.id)
    );

  const toggleGenre = (genreId: number) => {
    if (selectedGenres.includes(genreId)) {
      setSelectedGenres(selectedGenres.filter(id => id !== genreId));
    } else {
      setSelectedGenres([...selectedGenres, genreId]);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 50 }}
          className={`relative w-full max-w-2xl max-h-[90vh] ${theme.colors.background.card} rounded-2xl border ${theme.colors.border.main} overflow-hidden`}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700">
            <h2 className={`text-2xl font-bold ${theme.colors.text.primary} flex items-center gap-3`}>
              <Filter className="w-6 h-6" />
              Filtreler
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-400" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)] custom-scrollbar">
            {/* İçerik Türü */}
            <div className="mb-6">
              <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>İçerik Türü</h3>
              <div className="flex gap-3">
                <button
                  onClick={() => setIncludeMovies(!includeMovies)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    includeMovies 
                      ? 'bg-blue-600 text-white' 
                      : `${theme.colors.background.card} ${theme.colors.text.secondary}`
                  }`}
                >
                  <Film className="w-5 h-5" />
                  Filmler
                </button>
                <button
                  onClick={() => setIncludeTVShows(!includeTVShows)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    includeTVShows 
                      ? 'bg-purple-600 text-white' 
                      : `${theme.colors.background.card} ${theme.colors.text.secondary}`
                  }`}
                >
                  <Tv className="w-5 h-5" />
                  Diziler
                </button>
              </div>
            </div>

            {/* Türler */}
            <div className="mb-6">
              <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>Türler</h3>
              <div className="flex flex-wrap gap-2">
                {allGenres.map((genre) => (
                  <button
                    key={genre.id}
                    onClick={() => toggleGenre(genre.id)}
                    className={`px-3 py-2 rounded-lg text-sm transition-all ${
                      selectedGenres.includes(genre.id)
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                        : `${theme.colors.background.card} ${theme.colors.text.secondary} hover:bg-gray-600`
                    }`}
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Yıl Aralığı */}
            <div className="mb-6">
              <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>Yıl Aralığı</h3>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className={`block text-sm ${theme.colors.text.secondary} mb-2`}>Min Yıl</label>
                  <input
                    type="range"
                    min="1950"
                    max="2025"
                    value={yearRange.min}
                    onChange={(e) => setYearRange({...yearRange, min: parseInt(e.target.value)})}
                    className="w-full slider"
                  />
                  <span className={`text-sm ${theme.colors.text.primary}`}>{yearRange.min}</span>
                </div>
                <div className="flex-1">
                  <label className={`block text-sm ${theme.colors.text.secondary} mb-2`}>Max Yıl</label>
                  <input
                    type="range"
                    min="1950"
                    max="2025"
                    value={yearRange.max}
                    onChange={(e) => setYearRange({...yearRange, max: parseInt(e.target.value)})}
                    className="w-full slider"
                  />
                  <span className={`text-sm ${theme.colors.text.primary}`}>{yearRange.max}</span>
                </div>
              </div>
            </div>

            {/* Minimum IMDB Puanı */}
            <div className="mb-6">
              <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>Minimum IMDB Puanı</h3>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={minRating}
                onChange={(e) => setMinRating(parseFloat(e.target.value))}
                className="w-full slider"
              />
              <div className="flex justify-between mt-2">
                <span className={`text-sm ${theme.colors.text.secondary}`}>0</span>
                <span className={`text-sm ${theme.colors.text.primary} font-semibold`}>{minRating}</span>
                <span className={`text-sm ${theme.colors.text.secondary}`}>10</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex gap-3 p-6 border-t border-gray-700">
            <button
              onClick={onReset}
              className="flex-1 px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Sıfırla
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all"
            >
              Uygula
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

// Ana Komponent
export default function MovieWheelModernFinal() {
  const { theme } = useTheme();
  const { data: session } = useSession();
  const resultRef = useRef<HTMLDivElement>(null);

  // State
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<SpinResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showWinnerModal, setShowWinnerModal] = useState(false);

  // Filter states
  const [movieGenres, setMovieGenres] = useState<Genre[]>([]);
  const [tvGenres, setTvGenres] = useState<Genre[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [includeMovies, setIncludeMovies] = useState(true);
  const [includeTVShows, setIncludeTVShows] = useState(true);
  const [yearRange, setYearRange] = useState({ min: 1980, max: 2025 });
  const [minRating, setMinRating] = useState(0);

  // API yapılandırması kontrolü
  const isApiConfigured = Boolean(
    process.env.NEXT_PUBLIC_TMDB_API_KEY &&
    process.env.NEXT_PUBLIC_TMDB_API_KEY !== 'your_api_key_here'
  );

  // Genres yükle
  useEffect(() => {
    const loadGenres = async () => {
      try {
        console.log('🎭 MODERN: Genres yükleniyor...');
        const genreData = await MovieService.getGenres();
        console.log('✅ MODERN: Genres yüklendi:', genreData);
        setMovieGenres(genreData.movieGenres);
        setTvGenres(genreData.tvGenres);
      } catch (error) {
        console.error('❌ MODERN: Genre yükleme hatası:', error);
        setMovieGenres([]);
        setTvGenres([]);
      }
    };

    if (isApiConfigured) {
      loadGenres();
    }
  }, [isApiConfigured]);

  const handleSpin = async () => {
    console.log('🎯 MODERN: Çark dönmeye başlıyor...');
    
    if (isSpinning) {
      console.log('❌ MODERN: Zaten spinning');
      return;
    }

    try {
      console.log('1. MODERN: State başlangıcı');
      setIsSpinning(true);
      setError(null);
      setResult(null);
      
      // Ses çal
      try {
        await WheelSoundService.playSpinSound();
      } catch (soundError) {
        console.log('🔇 MODERN: Ses hatası (normal):', soundError);
      }

      console.log('2. MODERN: TMDB API Parametreleri:', {
        includeMovies,
        includeTVShows,
        selectedGenres: selectedGenres.length > 0 ? selectedGenres : 'Tümü',
        yearRange: `${yearRange.min}-${yearRange.max}`,
        minRating
      });
      
      // Önceden önerilen filmleri al (son 24 saat)
      const excludeIds = SuggestionHistoryService.getRecentMovieIds(24);
      console.log('🚫 MODERN: ExcludeIds (son 24 saat):', excludeIds.length);
      
      // Film önerisi al
      const movie = await MovieService.getRandomSuggestion(
        includeMovies,
        includeTVShows,
        selectedGenres.length > 0 ? selectedGenres : undefined,
        yearRange.min,
        yearRange.max,
        minRating,
        excludeIds // Tekrarlayan önerileri engelle
      );

      console.log('3. MODERN: 📽️ TMDB API Yanıtı:', movie);

      if (!movie) {
        throw new Error('Film önerisi alınamadı!');
      }

      // Öneriyi geçmişe kaydet
      const suggestionHistory = SuggestionHistoryService.addSuggestion(movie, {
        genres: selectedGenres,
        yearRange,
        minRating,
        includeMovies,
        includeTVShows
      });
      console.log('💾 MODERN: Öneri kaydedildi:', suggestionHistory.id);

      // 4 saniye bekle (çark animasyonu)
      setTimeout(() => {
        console.log('4. MODERN: ✅ Result set ediliyor:', movie.title);
        setResult(movie);
        setIsSpinning(false);
        
        // Kazanan sesi çal ve modal aç
        WheelSoundService.playWinnerSound()
          .then(() => {
            // Ses çaldıktan sonra modal'ı aç
            console.log('🏆 MODERN: Winner modal açılıyor');
            setTimeout(() => {
              setShowWinnerModal(true);
              console.log('🏆 MODERN: showWinnerModal = true yapıldı');
            }, 500); // Biraz daha bekle
          })
          .catch(err => {
            console.log('🔇 Ses hatası, modal yine de açılıyor:', err);
            setTimeout(() => {
              setShowWinnerModal(true);
              console.log('🏆 MODERN: showWinnerModal = true yapıldı (ses olmadan)');
            }, 500);
          });
        
        // Scroll
        setTimeout(() => {
          if (resultRef.current) {
            resultRef.current.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'center' 
            });
          }
        }, 500);
      }, 4000);

    } catch (error) {
      console.error('❌ MODERN: Çark hatası:', error);
      setIsSpinning(false);
      setError('Film alınırken bir hata oluştu. Lütfen tekrar deneyin.');
    }
  };

  const resetFilters = () => {
    setSelectedGenres([]);
    setYearRange({ min: 1980, max: 2025 });
    setMinRating(0);
    setIncludeMovies(true);
    setIncludeTVShows(true);
  };

  const handleNewSuggestion = () => {
    handleSpin();
  };

  // Debug logging
  return (
    <div className={`min-h-screen ${theme.colors.background.main}`}>
      {/* API Uyarısı */}
      {!isApiConfigured && (
        <div className="mb-8">
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 text-center">
              <p className="text-red-400">
                ⚠️ TMDB API anahtarı yapılandırılmamış. Lütfen .env.local dosyasını kontrol edin.
              </p>
            </div>
          </div>
        )}

        {/* Filtre Butonu */}
        <div className="text-center mb-8">
          <motion.button
            onClick={() => setShowFilterModal(true)}
            className={`px-6 py-3 ${theme.colors.background.card} border ${theme.colors.border.main} rounded-xl hover:scale-105 transition-all duration-300 flex items-center gap-3 mx-auto`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Filter className="w-5 h-5" />
            <span className={theme.colors.text.primary}>Filtreler</span>
          </motion.button>
        </div>

        {/* Modern Çark */}
        <div className="text-center mb-12">
          <ModernWheel 
            isSpinning={isSpinning} 
            onSpin={handleSpin}
          />
        </div>

        {/* Hata Mesajı */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 max-w-md mx-auto">
              <p className="text-red-400">{error}</p>
            </div>
          </motion.div>
        )}

        {/* Önerinizi Göster Butonu */}
        {result && !showWinnerModal && (
          <div className="text-center mt-12">
            <motion.button
              onClick={() => setShowWinnerModal(true)}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold text-lg rounded-2xl shadow-2xl hover:shadow-green-500/25 transition-all duration-300 flex items-center gap-3 mx-auto"
            >
              <Star className="w-6 h-6" />
              🎬 Önerinizi Göster
            </motion.button>
          </div>
        )}

        {/* Winner Modal */}
        <WinnerModal
          isOpen={showWinnerModal}
          onClose={() => setShowWinnerModal(false)}
          movie={result}
          onNewSuggestion={handleNewSuggestion}
        />

        {/* Filtre Modal */}
        <FilterModal
          isOpen={showFilterModal}
          onClose={() => setShowFilterModal(false)}
          movieGenres={movieGenres}
          tvGenres={tvGenres}
          selectedGenres={selectedGenres}
          setSelectedGenres={setSelectedGenres}
          includeMovies={includeMovies}
          setIncludeMovies={setIncludeMovies}
          includeTVShows={includeTVShows}
          setIncludeTVShows={setIncludeTVShows}
          yearRange={yearRange}
          setYearRange={setYearRange}
          minRating={minRating}
          setMinRating={setMinRating}
          onReset={resetFilters}
        />
    </div>
  );
};
