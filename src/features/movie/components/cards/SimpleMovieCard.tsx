'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Star, Calendar, ExternalLink } from 'lucide-react';
import { GlassCard } from '@/shared/components/ui/GlassCard';
import type { Movie } from '@/core/types/movie';

interface SimpleMovieCardProps {
  movie: Movie | null;
}

export const SimpleMovieCard: React.FC<SimpleMovieCardProps> = ({ movie }) => {
  console.log('🎬 SimpleMovieCard render:', movie);
  
  if (!movie) {
    console.log('❌ Movie null, kart gösterilmiyor');
    return null;
  }

  const getImageUrl = (path: string | null) => {
    if (!path) return '/placeholder-movie.jpg';
    return `https://image.tmdb.org/t/p/w500${path}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).getFullYear();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-md mx-auto"
    >
      <GlassCard className="overflow-hidden p-0">
        {/* Film Posteri */}
        <div className="relative">
          <img
            src={getImageUrl(movie.poster_path)}
            alt={movie.title}
            className="w-full h-80 object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/placeholder-movie.jpg';
            }}
          />
          
          {/* IMDB Puanı */}
          <div className="absolute top-3 right-3 bg-black/80 rounded-full px-2 py-1 flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-white text-sm font-bold">
              {movie.vote_average?.toFixed(1) || 'N/A'}
            </span>
          </div>
        </div>

        {/* Film Bilgileri */}
        <div className="p-4">
          <h2 className="text-xl font-bold text-white mb-2">
            {movie.title}
          </h2>
          
          {movie.release_date && (
            <div className="flex items-center text-gray-300 mb-3">
              <Calendar className="w-4 h-4 mr-2" />
              <span>{formatDate(movie.release_date)}</span>
            </div>
          )}

          {movie.overview && (
            <p className="text-gray-300 text-sm mb-4 line-clamp-3">
              {movie.overview.length > 150 
                ? movie.overview.substring(0, 150) + '...' 
                : movie.overview
              }
            </p>
          )}

          {/* Detay Butonu */}
          <button
            onClick={() => window.open(`https://www.themoviedb.org/movie/${movie.id}`, '_blank')}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded flex items-center justify-center gap-2 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Detayları Gör</span>
          </button>
        </div>
      </GlassCard>
    </motion.div>
  );
};
