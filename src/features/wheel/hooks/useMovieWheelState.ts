'use client';

import { useState, useEffect } from 'react';
import { MovieService } from '@/features/movie/services/movieService';
import { UserSuggestionsService } from '@/features/movie/services/userSuggestionsService';
import type { SpinResult, Genre } from '@/core/types/movie';

export interface MovieWheelState {
  isSpinning: boolean;
  rotation: number;
  result: SpinResult | null;
  selectedMovie: SpinResult | null;
  error: string | null;
  includeMovies: boolean;
  includeTVShows: boolean;
  selectedGenres: number[];
  yearRange: { min: number; max: number };
  minRating: number;
  showSettings: boolean;
  showApiWarning: boolean;
  showSuggestions: boolean;
  showStats: boolean;
  suggestionsCount: number;
  showSocialShare: boolean;
  showSendToFriends: boolean;
  genres: { movieGenres: Genre[], tvGenres: Genre[] };
}

export const useMovieWheelState = (initialGenres?: { movieGenres: Genre[], tvGenres: Genre[] }) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<SpinResult | null>(null);
  const [includeMovies, setIncludeMovies] = useState(true);
  const [includeTVShows, setIncludeTVShows] = useState(true);
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [yearRange, setYearRange] = useState({ min: 1980, max: new Date().getFullYear() });
  const [minRating, setMinRating] = useState(0);
  const [showSettings, setShowSettings] = useState(true);
  const [showApiWarning, setShowApiWarning] = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [suggestionsCount, setSuggestionsCount] = useState(0);
  const [showSocialShare, setShowSocialShare] = useState(false);
  const [showSendToFriends, setShowSendToFriends] = useState(false);
  const [genres, setGenres] = useState<{ movieGenres: Genre[], tvGenres: Genre[] }>({ movieGenres: [], tvGenres: [] });

  // Debug result değişikliklerini takip et
  useEffect(() => {
    console.log('🔄 Result state değişti:', result ? result.title : 'null');
  }, [result]);

  // Debug genres değişikliklerini takip et
  useEffect(() => {
    console.log('🎭 Genres state değişti:', {
      movieGenres: genres.movieGenres.length,
      tvGenres: genres.tvGenres.length,
      total: genres.movieGenres.length + genres.tvGenres.length
    });
  }, [genres]);

  // API durumunu kontrol et
  const isApiConfigured = Boolean(
    process.env.NEXT_PUBLIC_TMDB_API_KEY && 
    process.env.NEXT_PUBLIC_TMDB_API_KEY !== 'your_api_key_here'
  );

  // Component mount edildiğinde çalışır
  useEffect(() => {
    setShowApiWarning(!isApiConfigured);
    
    // Öneriler sayısını yükle
    const loadSuggestionsCount = () => {
      const userStats = UserSuggestionsService.getUserStats();
      setSuggestionsCount(userStats.total);
    };
    
    loadSuggestionsCount();
    
    // Sayfa her odaklandığında güncelle
    const handleFocus = () => loadSuggestionsCount();
    window.addEventListener('focus', handleFocus);
    
    return () => window.removeEventListener('focus', handleFocus);
  }, [isApiConfigured]);

  // Genre'ları yükle
  useEffect(() => {
    const loadGenres = async () => {
      console.log('🎭 Genre yükleme başlıyor...');
      if (!initialGenres) {
        try {
          console.log('🌐 TMDB\'den genre\'lar getiriliyor...');
          const genreData = await MovieService.getGenres();
          console.log('✅ Genre\'lar yüklendi:', genreData);
          setGenres(genreData);
        } catch (error) {
          console.error('❌ Genre yükleme hatası:', error);
          setGenres({ movieGenres: [], tvGenres: [] });
        }
      } else {
        console.log('📦 Initial genre\'lar kullanılıyor:', initialGenres);
        setGenres(initialGenres);
      }
    };

    loadGenres();
  }, [initialGenres]);

  const state: MovieWheelState = {
    isSpinning,
    rotation,
    result,
    selectedMovie: result,
    error: null,
    includeMovies,
    includeTVShows,
    selectedGenres,
    yearRange,
    minRating,
    showSettings,
    showApiWarning,
    showSuggestions,
    showStats,
    suggestionsCount,
    showSocialShare,
    showSendToFriends,
    genres,
  };

  const actions = {
    setIsSpinning,
    setRotation,
    setResult: (value: SpinResult | null) => {
      console.log('🎯 Hook setResult çağrıldı:', value ? value.title : 'null');
      setResult(value);
    },
    setIncludeMovies,
    setIncludeTVShows,
    setSelectedGenres,
    toggleGenre: (genreId: number) => {
      setSelectedGenres(prev => 
        prev.includes(genreId)
          ? prev.filter(id => id !== genreId)
          : [...prev, genreId]
      );
    },
    setYearRange,
    setMinRating,
    setShowSettings,
    setShowApiWarning,
    setShowSuggestions,
    setShowStats,
    setSuggestionsCount,
    setShowSocialShare,
    setShowSendToFriends,
    setGenres,
  };

  return { state, actions, isApiConfigured };
};
