'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Film, 
  Heart, 
  Calendar,
  ExternalLink,
  Clock
} from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { GlassCard } from '@/shared/components/ui/GlassCard';
import { useProfile } from '../../hooks/useProfile';
import { RecentSpin, RecentFavorite, RecentWatchlistItem } from '../../types';

export const ProfileActivity: React.FC = () => {
  const { theme } = useTheme();
  const { activity, loading } = useProfile();

  if (loading) {
    return (
      <GlassCard className="animate-pulse">
        <div className="h-64 bg-white/10 rounded"></div>
      </GlassCard>
    );
  }

  if (!activity) {
    return (
      <GlassCard>
        <div className="text-center py-12">
          <Clock className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Henüz Aktivite Yok
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Çark çevirmeye başladığınızda aktiviteleriniz burada görünecek.
          </p>
        </div>
      </GlassCard>
    );
  }

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Son Çark Sonuçları */}
      {activity.recentSpins && activity.recentSpins.length > 0 && (
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <Film className="mr-2 h-5 w-5" />
              Son Çark Sonuçları
            </h3>
          </div>
          <div className="space-y-3">
            {activity.recentSpins.slice(0, 5).map((spin, index) => (
              <motion.div
                key={spin.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              >
                {spin.posterPath ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w92${spin.posterPath}`}
                    alt={spin.title}
                    className="w-12 h-16 object-cover rounded shadow-sm"
                  />
                ) : (
                  <div className="w-12 h-16 bg-gray-300 dark:bg-gray-600 rounded flex items-center justify-center">
                    <Film className="h-6 w-6 text-gray-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {spin.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {spin.type === 'movie' ? 'Film' : 'Dizi'} • {formatDate(spin.createdAt)}
                  </p>
                  {spin.userRating && (
                    <div className="flex items-center mt-1">
                      <div className="flex text-yellow-400">
                        {'★'.repeat(Math.floor(spin.userRating / 2))}
                      </div>
                      <span className="text-xs text-gray-500 ml-1">
                        {spin.userRating}/10
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex space-x-2">
                  {spin.favorite && (
                    <Heart className="h-4 w-4 text-red-500 fill-current" />
                  )}
                  {spin.watched && (
                    <div className="px-2 py-1 bg-green-500/20 text-green-600 dark:text-green-400 text-xs rounded">
                      İzlendi
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Son Favoriler */}
      {activity.recentFavorites && activity.recentFavorites.length > 0 && (
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <Heart className="mr-2 h-5 w-5 text-red-500" />
              Son Favoriler
            </h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {activity.recentFavorites.map((favorite, index) => (
              <motion.div
                key={favorite.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="group relative"
              >
                {favorite.posterPath ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w185${favorite.posterPath}`}
                    alt={favorite.title}
                    className="w-full aspect-[2/3] object-cover rounded-lg shadow-sm group-hover:shadow-md transition-shadow"
                  />
                ) : (
                  <div className="w-full aspect-[2/3] bg-gray-300 dark:bg-gray-600 rounded-lg flex items-center justify-center">
                    <Film className="h-8 w-8 text-gray-500" />
                  </div>
                )}
                <div className="mt-2">
                  <p className="text-xs font-medium text-gray-900 dark:text-white truncate">
                    {favorite.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(favorite.addedAt)}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Son İzleme Listesi */}
      {activity.recentWatchlist && activity.recentWatchlist.length > 0 && (
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <Calendar className="mr-2 h-5 w-5" />
              Son İzleme Listesi
            </h3>
          </div>
          <div className="space-y-3">
            {activity.recentWatchlist.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              >
                {item.posterPath ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w92${item.posterPath}`}
                    alt={item.title}
                    className="w-12 h-16 object-cover rounded shadow-sm"
                  />
                ) : (
                  <div className="w-12 h-16 bg-gray-300 dark:bg-gray-600 rounded flex items-center justify-center">
                    <Film className="h-6 w-6 text-gray-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {item.type === 'movie' ? 'Film' : 'Dizi'} • {formatDate(item.addedAt)}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  {item.priority > 0 && (
                    <div className="px-2 py-1 bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs rounded">
                      Öncelik: {item.priority}/5
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Aktivite Yoksa */}
      {(!activity.recentSpins || activity.recentSpins.length === 0) &&
       (!activity.recentFavorites || activity.recentFavorites.length === 0) &&
       (!activity.recentWatchlist || activity.recentWatchlist.length === 0) && (
        <GlassCard>
          <div className="text-center py-12">
            <Clock className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Henüz Aktivite Yok
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Çark çevirmeye ve favori eklemeye başladığınızda aktiviteleriniz burada görünecek.
            </p>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
