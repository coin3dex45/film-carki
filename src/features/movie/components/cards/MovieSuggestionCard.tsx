'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Star, Calendar, Clock, ExternalLink, Share2, Send } from 'lucide-react';
import { GlassCard, Button } from '@/shared/components/ui/GlassCard';
import type { Movie } from '@/core/types/movie';

interface MovieSuggestionCardProps {
  movie: Movie | null;
  isVisible: boolean;
  onSocialShare?: () => void;
  onSendToFriend?: () => void;
}

export const MovieSuggestionCard: React.FC<MovieSuggestionCardProps> = ({
  movie,
  isVisible,
  onSocialShare,
  onSendToFriend
}) => {
  if (!movie) {
    return null;
  }

  const getImageUrl = (path: string | null) => {
    if (!path) return '/placeholder-movie.jpg';
    return `https://image.tmdb.org/t/p/w500${path}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const getGenreNames = (genreIds: number[]) => {
    const genreMap: { [key: number]: string } = {
      28: 'Aksiyon', 12: 'Macera', 16: 'Animasyon', 35: 'Komedi',
      80: 'Suç', 99: 'Belgesel', 18: 'Drama', 10751: 'Aile',
      14: 'Fantastik', 36: 'Tarih', 27: 'Korku', 10402: 'Müzik',
      9648: 'Gizem', 10749: 'Romantik', 878: 'Bilim Kurgu',
      10770: 'TV Film', 53: 'Gerilim', 10752: 'Savaş', 37: 'Western'
    };
    
    return genreIds.map(id => genreMap[id] || 'Bilinmeyen').join(', ');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-4xl mx-auto px-4 py-8"
    >
      <GlassCard className="overflow-hidden">
        <div className="md:flex">
          {/* Film Posteri */}
          <div className="md:w-1/3">
            <img
              src={getImageUrl(movie.poster_path)}
              alt={movie.title}
              className="w-full h-64 md:h-full object-cover"
            />
          </div>

          {/* Film Bilgileri */}
          <div className="md:w-2/3 p-6">
            {/* Başlık ve Yıl */}
            <div className="mb-4">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                {movie.title}
              </h2>
              {movie.release_date && (
                <div className="flex items-center text-gray-300 mb-2">
                  <Calendar size={16} className="mr-2" />
                  <span>{formatDate(movie.release_date)}</span>
                </div>
              )}
            </div>

            {/* Puan ve Türler */}
            <div className="flex flex-wrap gap-4 mb-4">
              {movie.vote_average > 0 && (
                <div className="flex items-center bg-yellow-500/20 px-3 py-1 rounded-full">
                  <Star size={16} className="text-yellow-400 mr-1" />
                  <span className="text-yellow-400 font-semibold">
                    {movie.vote_average.toFixed(1)}
                  </span>
                </div>
              )}
              
              {movie.genre_ids && movie.genre_ids.length > 0 && (
                <div className="flex items-center bg-blue-500/20 px-3 py-1 rounded-full">
                  <span className="text-blue-400 text-sm">
                    {getGenreNames(movie.genre_ids)}
                  </span>
                </div>
              )}
            </div>

            {/* Özet */}
            {movie.overview && (
              <div className="mb-6">
                <p className="text-gray-300 leading-relaxed">
                  {movie.overview}
                </p>
              </div>
            )}

            {/* Aksiyon Butonları */}
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => window.open(`https://www.imdb.com/find?q=${encodeURIComponent(movie.title)}`, '_blank')}
                className="flex items-center space-x-2"
              >
                <ExternalLink size={16} />
                <span>IMDb'de Aç</span>
              </Button>

              {onSocialShare && (
                <Button
                  onClick={onSocialShare}
                  variant="secondary"
                  className="flex items-center space-x-2"
                >
                  <Share2 size={16} />
                  <span>Paylaş</span>
                </Button>
              )}

              {onSendToFriend && (
                <Button
                  onClick={onSendToFriend}
                  variant="secondary"
                  className="flex items-center space-x-2"
                >
                  <Send size={16} />
                  <span>Arkadaşıma Gönder</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
};
