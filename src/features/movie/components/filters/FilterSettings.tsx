'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Filter, Calendar, Star, Tv, Film } from 'lucide-react';
import { GlassCard, Button } from '@/shared/components/ui/GlassCard';
import type { Genre } from '@/core/types/movie';

interface FilterSettingsProps {
  showSettings: boolean;
  onToggleSettings: () => void;
  includeMovies: boolean;
  includeTVShows: boolean;
  selectedGenres: number[];
  yearRange: { min: number; max: number };
  minRating: number;
  onIncludeMoviesChange: (value: boolean) => void;
  onIncludeTVShowsChange: (value: boolean) => void;
  onGenreToggle: (genreId: number) => void;
  onYearRangeChange: (range: { min: number; max: number }) => void;
  onMinRatingChange: (rating: number) => void;
  genres: { movieGenres: Genre[]; tvGenres: Genre[] };
  isApiConfigured: boolean;
}

export const FilterSettings: React.FC<FilterSettingsProps> = ({
  showSettings,
  onToggleSettings,
  includeMovies,
  includeTVShows,
  selectedGenres,
  yearRange,
  minRating,
  onIncludeMoviesChange,
  onIncludeTVShowsChange,
  onGenreToggle,
  onYearRangeChange,
  onMinRatingChange,
  genres,
  isApiConfigured
}) => {
  const allGenres = [...genres.movieGenres, ...genres.tvGenres]
    .filter((genre, index, self) => 
      index === self.findIndex(g => g.id === genre.id)
    );

  const currentYear = new Date().getFullYear();

  return (
    <div className="w-full max-w-6xl mb-8">
      {/* Filtre Başlığı */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex justify-center mb-6"
      >
        <div className="flex items-center gap-2 text-white">
          <Filter className="text-purple-400" size={20} />
          <span className="text-xl font-semibold">
            Filtre Ayarları {selectedGenres.length > 0 && `(${selectedGenres.length} tür seçili)`}
          </span>
        </div>
      </motion.div>

      {/* Settings Panel - Her Zaman Görünür */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      >
        <GlassCard className="p-8">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              <Filter className="text-purple-400" size={24} />
              Film & Dizi Filtreleri
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Sol Kolon */}
            <div className="space-y-6">
              {/* İçerik Türü */}
              <div>
                <label className="block text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Tv className="text-blue-400" size={16} />
                  İçerik Türü
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={() => onIncludeMoviesChange(!includeMovies)}
                    variant={includeMovies ? 'primary' : 'ghost'}
                    className={`justify-center ${
                      includeMovies 
                        ? 'bg-blue-500/30 border-blue-400 text-blue-200' 
                        : 'border-white/20 text-white/60 hover:text-white hover:border-white/40'
                    }`}
                  >
                    <Film className="mr-2" size={16} />
                    Filmler
                  </Button>
                  <Button
                    onClick={() => onIncludeTVShowsChange(!includeTVShows)}
                    variant={includeTVShows ? 'primary' : 'ghost'}
                    className={`justify-center ${
                      includeTVShows 
                        ? 'bg-green-500/30 border-green-400 text-green-200' 
                        : 'border-white/20 text-white/60 hover:text-white hover:border-white/40'
                    }`}
                  >
                    <Tv className="mr-2" size={16} />
                    Diziler
                  </Button>
                </div>
              </div>

              {/* Yıl Aralığı */}
              <div>
                <label className="block text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Calendar className="text-purple-400" size={16} />
                  Yapım Yılı ({yearRange.min} - {yearRange.max})
                </label>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">En Eski</label>
                    <input
                      type="range"
                      min="1900"
                      max={currentYear}
                      value={yearRange.min}
                      onChange={(e) => onYearRangeChange({ 
                        min: parseInt(e.target.value), 
                        max: yearRange.max 
                      })}
                      className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer 
                        [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 
                        [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-500 
                        [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">En Yeni</label>
                    <input
                      type="range"
                      min="1900"
                      max={currentYear}
                      value={yearRange.max}
                      onChange={(e) => onYearRangeChange({ 
                        min: yearRange.min, 
                        max: parseInt(e.target.value) 
                      })}
                      className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer 
                        [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 
                        [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-500 
                        [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Minimum Puan */}
              <div>
                <label className="block text-sm font-semibold text-white mb-4 flex items-center gap-2">
                  <Star className="text-yellow-400" size={16} />
                  Minimum IMDB Puanı ({(minRating / 2).toFixed(1)}/5)
                </label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={minRating}
                  onChange={(e) => onMinRatingChange(parseFloat(e.target.value))}
                  className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer 
                    [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 
                    [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-yellow-500 
                    [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-lg"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>0/5</span>
                  <span>5/5</span>
                </div>
              </div>
            </div>

            {/* Sağ Kolon - Türler */}
            <div>
              <label className="block text-sm font-semibold text-white mb-4">
                Film/Dizi Türleri ({selectedGenres.length} seçili)
              </label>
              
              {!isApiConfigured ? (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
                  <p className="text-red-300 text-sm">
                    🔑 Türleri görmek için TMDB API anahtarı gerekli
                  </p>
                </div>
              ) : (
                <div className="max-h-64 overflow-y-auto pr-2 scrollbar-thin scrollbar-track-white/10 scrollbar-thumb-white/30">
                  <div className="grid grid-cols-1 gap-2">
                    {allGenres.map((genre) => (
                      <motion.button
                        key={genre.id}
                        onClick={() => onGenreToggle(genre.id)}
                        className={`px-4 py-2 rounded-lg border transition-all duration-200 text-sm text-left ${
                          selectedGenres.includes(genre.id)
                            ? 'bg-purple-500/30 border-purple-400 text-purple-200'
                            : 'bg-white/5 border-white/20 text-white/70 hover:bg-white/10 hover:border-white/40 hover:text-white'
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        {selectedGenres.includes(genre.id) ? '✓ ' : ''}{genre.name}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {selectedGenres.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 pt-4 border-t border-white/20"
                >
                  <Button
                    onClick={() => selectedGenres.forEach(id => onGenreToggle(id))}
                    variant="ghost"
                    size="sm"
                    className="w-full text-red-300 hover:text-red-200 hover:bg-red-500/10"
                  >
                    Tümünü Temizle
                  </Button>
                </motion.div>
              )}
            </div>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};
