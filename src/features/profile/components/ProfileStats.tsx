'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users, Heart, Clock, Star, Film, Tv, Book, BarChart3 } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import type { ProfileStats as ProfileStatsType } from '../types';

interface ProfileStatsProps {
  stats: ProfileStatsType | null;
}

export const ProfileStats: React.FC<ProfileStatsProps> = ({ stats }) => {
  const { theme } = useTheme();

  const StatCard = ({ icon: Icon, title, value, description, color }: any) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`${theme.colors.background.card} rounded-xl p-6 ${theme.colors.background.hover} transition-all duration-300`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg bg-gradient-to-r ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className={`text-2xl font-bold ${theme.colors.text.primary}`}>
          {value}
        </div>
      </div>
      <h3 className={`font-semibold ${theme.colors.text.primary} mb-1`}>
        {title}
      </h3>
      <p className={`text-sm ${theme.colors.text.secondary}`}>
        {description}
      </p>
    </motion.div>
  );

  if (!stats) {
    return (
      <div className={`${theme.colors.background.card} rounded-xl p-6`}>
        <div className="animate-pulse">
          <div className={`h-6 ${theme.colors.background.hover} rounded mb-4`}></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className={`h-4 ${theme.colors.background.hover} rounded`}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={TrendingUp}
          title="Toplam Çevirme"
          value={stats?.totalSpins || 0}
          description="Bugüne kadar"
          color="from-blue-500 to-blue-600"
        />
        
        <StatCard
          icon={Heart}
          title="Favoriler"
          value={stats?.favoriteGenres?.reduce((acc, genre) => acc + genre.count, 0) || 0}
          description="Beğenilen türler"
          color="from-red-500 to-pink-600"
        />
        
        <StatCard
          icon={Users}
          title="Arkadaşlar"
          value={stats?.friendsCount || 0}
          description="Toplam arkadaş"
          color="from-purple-500 to-violet-600"
        />
        
        <StatCard
          icon={Star}
          title="Aktivite Puanı"
          value={Math.round((stats?.totalSpins || 0) / 10)}
          description="Seviye puanı"
          color="from-yellow-500 to-orange-600"
        />
      </div>

      {/* Charts and Additional Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Favorite Genres */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${theme.colors.background.card} rounded-xl p-6`}
        >
          <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-6 flex items-center`}>
            <BarChart3 className="mr-3 w-6 h-6" />
            En Sevilen Türler
          </h3>
          
          {stats.favoriteGenres && stats.favoriteGenres.length > 0 ? (
            <div className="space-y-4">
              {stats.favoriteGenres.map((genre, index) => {
                const percentage = stats.totalSpins > 0 ? (genre.count / stats.totalSpins) * 100 : 0;
                return (
                  <motion.div
                    key={genre.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between"
                  >
                    <span className={theme.colors.text.primary}>{genre.name}</span>
                    <div className="flex items-center gap-2">
                      <div className={`w-24 h-2 ${theme.colors.background.hover} rounded-full overflow-hidden`}>
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className={`text-sm ${theme.colors.text.secondary}`}>
                        {genre.count}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className={`text-center py-8 ${theme.colors.text.muted}`}>
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Henüz tür tercihi verisi yok</p>
            </div>
          )}
        </motion.div>

        {/* Activity Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${theme.colors.background.card} rounded-xl p-6`}
        >
          <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-6`}>
            Haftalık Aktivite
          </h3>
          <div className="h-64 flex items-center justify-center">
            <div className={`text-center ${theme.colors.text.muted}`}>
              <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Grafik yakında eklenecek</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`${theme.colors.background.card} rounded-xl p-6`}
      >
        <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-6`}>
          Son Aktiviteler
        </h3>
        <div className="space-y-4">
          {stats.totalSpins > 0 ? (
            [1, 2, 3].map((item) => (
              <div key={item} className={`flex items-center gap-4 p-4 rounded-lg ${theme.colors.background.hover}`}>
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <Film className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className={`font-medium ${theme.colors.text.primary}`}>
                    Film çevirme yaptı
                  </h4>
                  <p className={`text-sm ${theme.colors.text.secondary}`}>
                    {item} saat önce
                  </p>
                </div>
                <Star className={`w-5 h-5 ${theme.colors.text.muted}`} />
              </div>
            ))
          ) : (
            <div className={`col-span-full text-center ${theme.colors.text.muted} py-8`}>
              <Film className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">Henüz aktivite yok</p>
              <p className="text-sm">İlk çark çevirmenizi yaparak başlayın</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
