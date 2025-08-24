'use client';

import { MovieService } from '@/features/movie/services/movieService';
import { UserSuggestionsService } from '@/features/movie/services/userSuggestionsService';
import { UserStatsService } from '@/features/stats/services/userStatsService';
import { DatabaseStatsService } from '@/features/stats/services/databaseStatsService';
import { WheelSoundService } from '@/features/wheel/services/wheelSoundService';
import { ScrollUtils } from '@/shared/utils/scrollUtils';
import type { SpinResult } from '@/core/types/movie';
import type { Session } from 'next-auth';

interface UseSpinLogicParams {
  isSpinning: boolean;
  setIsSpinning: (value: boolean) => void;
  includeMovies: boolean;
  includeTVShows: boolean;
  selectedGenres: number[];
  yearRange: { min: number; max: number };
  minRating: number;
  rotation: number;
  setRotation: (value: number) => void;
  setResult: (result: SpinResult | null) => void;
  setSuggestionsCount: (count: number) => void;
  session: Session | null;
}

export const useSpinLogic = (params: UseSpinLogicParams) => {
  const {
    isSpinning,
    setIsSpinning,
    includeMovies,
    includeTVShows,
    selectedGenres,
    yearRange,
    minRating,
    rotation,
    setRotation,
    setResult,
    setSuggestionsCount,
    session
  } = params;

  const handleSpin = async () => {
    console.log('🎯 Spin button clicked!');
    
    if (isSpinning) {
      console.log('⏳ Already spinning, ignoring click');
      return;
    }

    if (!includeMovies && !includeTVShows) {
      console.log('❌ No content types selected');
      return;
    }

    console.log('🌪️ Starting spin...');
    
    // Ses efekti çal
    try {
      await WheelSoundService.playSpinSound();
    } catch (error) {
      console.log('🔇 Ses çalma hatası:', error);
    }
    
    setIsSpinning(true);
    setResult(null);

    // Çark animasyonu için rastgele dönüş
    const newRotation = rotation + 1440 + Math.random() * 1440;
    setRotation(newRotation);

    try {
      console.log('🔍 Calling MovieService.getRandomSuggestion...');
      const suggestion = await MovieService.getRandomSuggestion(
        includeMovies,
        includeTVShows,
        selectedGenres.length > 0 ? selectedGenres : undefined,
        yearRange.min,
        yearRange.max,
        minRating > 0 ? minRating : undefined
      );

      console.log('📝 Received suggestion:', suggestion);

      if (!suggestion) {
        console.log('❌ No suggestion received');
        setIsSpinning(false);
        return;
      }

      // Kısa animasyon süresi
      setTimeout(async () => {
        console.log('✅ Setting result:', suggestion.title);
        setResult(suggestion);
        
        // Öneriyi kullanıcı için kaydet
        UserSuggestionsService.saveSuggestion(suggestion);
        console.log('💾 Suggestion saved to user suggestions');
        
        // İstatistik kaydı yap (LocalStorage)
        const detailedSuggestion = {
          ...suggestion,
          suggested_at: new Date().toISOString()
        };
        UserStatsService.recordSpin(detailedSuggestion);
        console.log('📊 Local statistics recorded');

        // Cache'i temizle ki yeni istatistikler yüklensin
        if (session?.user?.id) {
          try {
            // DatabaseStatsService cache'ini temizle
            const dbStatsService = await import('@/features/stats/services/databaseStatsService');
            dbStatsService.databaseStatsService.clearCache();
            console.log('🗑️ Database stats cache cleared');
          } catch (error) {
            console.error('Error clearing database cache:', error);
          }
        }
        
        // Öneriler sayısını güncelle
        const userStats = UserSuggestionsService.getUserStats();
        setSuggestionsCount(userStats.total);
        
        setIsSpinning(false);
        console.log('🔄 State updated');

        // Biraz bekle sonra kazanan sesi çal ve scroll yap
        setTimeout(async () => {
          try {
            await WheelSoundService.playWinnerSound();
          } catch (error) {
            console.log('🔇 Kazanan sesi hatası:', error);
          }
          
          // Scroll işlemini biraz geciktir ki animasyon tamamlansın
          setTimeout(() => {
            ScrollUtils.scrollToResult();
          }, 500);
        }, 300);
      }, 1500);
    } catch (error) {
      console.error('❌ Error in handleSpin:', error);
      setIsSpinning(false);
    }
  };

  return { handleSpin };
};
