'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Film } from 'lucide-react';
import { GlassCard } from '@/shared/components/ui/GlassCard';
import type { ProfileStats as ProfileStatsType } from '../types';

interface ProfileStatsProps {
  stats: ProfileStatsType | null;
}

export const ProfileStats: React.FC<ProfileStatsProps> = ({ stats }) => {
  if (!stats) {
    return (
      <GlassCard className="p-6 bg-theme-card">
        <div className="animate-pulse">
          <div className="h-6 bg-theme-secondary rounded mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-4 bg-theme-secondary rounded"></div>
            ))}
          </div>
        </div>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      {/* Favori Türler */}
      <GlassCard className="p-6 bg-theme-card">
        <h3 className="text-xl font-bold mb-6 flex items-center text-theme-primary">
          <BarChart3 className="mr-3 accent-theme" size={24} />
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
                  <div className="flex items-center space-x-4 flex-1">
                    <span className="font-medium text-theme-primary min-w-[120px]">
                      {genre.name}
                    </span>
                    <div className="flex-1 h-3 bg-theme-secondary rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ delay: index * 0.1 + 0.2, duration: 0.8 }}
                        className="h-full bg-theme-primary rounded-full"
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 ml-4">
                    <span className="text-sm font-bold text-theme-primary min-w-[30px] text-right">
                      {genre.count}
                    </span>
                    <span className="text-xs text-theme-secondary min-w-[50px] text-right">
                      ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Film size={48} className="mx-auto mb-4 text-theme-secondary" />
            <p className="text-theme-secondary text-lg mb-2">
              Henüz film tercihi bulunmuyor
            </p>
            <p className="text-theme-secondary text-sm">
              Çarkı çevirerek tercihlerini oluştur!
            </p>
          </div>
        )}
      </GlassCard>

      {/* Ek İstatistikler - gelecekte eklenebilir */}
      {stats.totalSpins > 0 && (
        <GlassCard className="p-6 bg-theme-card">
          <h3 className="text-lg font-bold mb-4 text-theme-primary">
            Film Çark İstatistikleri
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-theme-primary">
                {stats.totalSpins}
              </div>
              <div className="text-sm text-theme-secondary">
                Toplam Çevirme
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-theme-primary">
                {stats.monthlySpins}
              </div>
              <div className="text-sm text-theme-secondary">
                Bu Ayki Çevirme
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold text-theme-primary">
                {stats.averageRating ? stats.averageRating.toFixed(1) : '0.0'}
              </div>
              <div className="text-sm text-theme-secondary">
                Ortalama Puan
              </div>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
