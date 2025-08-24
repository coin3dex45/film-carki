'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSession } from 'next-auth/react';
import { TrendingUp, Users, Heart, Clock, Star, Film, Tv } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';

interface UserStats {
  totalSpins: number;
  totalFavorites: number;
  totalWatchlist: number;
  totalFollowers: number;
  totalFollowing: number;
  recentSpins: any[];
  favoriteGenres: any[];
  watchTime: number;
}

export default function StatsPage() {
  const { data: session, status } = useSession();
  const { theme } = useTheme();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) {
      loadStats();
    }
  }, [session]);

  const loadStats = async () => {
    try {
      setLoading(true);
      // API çağrısı burada olacak
      // Şimdilik mock data
      setStats({
        totalSpins: 42,
        totalFavorites: 15,
        totalWatchlist: 8,
        totalFollowers: 24,
        totalFollowing: 18,
        recentSpins: [],
        favoriteGenres: [],
        watchTime: 120
      });
    } catch (error) {
      console.error('Stats yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className={`text-lg text-center ${theme.colors.text.primary}`}>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          Yükleniyor...
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="text-center">
        <h2 className={`text-2xl font-bold mb-4 ${theme.colors.text.primary}`}>Giriş Yapmanız Gerekiyor</h2>
        <p className={`mb-6 ${theme.colors.text.secondary}`}>İstatistiklerinizi görüntülemek için giriş yapın.</p>
      </div>
    );
  }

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

  return (
    <div className="max-w-6xl mx-auto space-y-8">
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
          value={stats?.totalFavorites || 0}
          description="Beğenilen içerikler"
          color="from-red-500 to-pink-600"
        />
        
        <StatCard
          icon={Clock}
          title="İzleme Listesi"
          value={stats?.totalWatchlist || 0}
          description="Sonra izlenecekler"
          color="from-green-500 to-emerald-600"
        />
        
        <StatCard
          icon={Users}
          title="Takipçiler"
          value={stats?.totalFollowers || 0}
          description="Sizi takip edenler"
          color="from-purple-500 to-violet-600"
        />
      </div>

      {/* Charts and Additional Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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

        {/* Favorite Genres */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${theme.colors.background.card} rounded-xl p-6`}
        >
          <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-6`}>
            Favori Türler
          </h3>
          <div className="space-y-4">
            {['Aksiyon', 'Komedi', 'Drama', 'Bilim Kurgu'].map((genre, index) => (
              <div key={genre} className="flex items-center justify-between">
                <span className={theme.colors.text.primary}>{genre}</span>
                <div className="flex items-center gap-2">
                  <div className={`w-24 h-2 ${theme.colors.background.hover} rounded-full overflow-hidden`}>
                    <div 
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                      style={{ width: `${(4 - index) * 25}%` }}
                    />
                  </div>
                  <span className={`text-sm ${theme.colors.text.secondary}`}>
                    {4 - index}
                  </span>
                </div>
              </div>
            ))}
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
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex items-center gap-4 p-4 rounded-lg bg-white/5">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Film className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h4 className={`font-medium ${theme.colors.text.primary}`}>
                  Film çevirme yaptı
                </h4>
                <p className={`text-sm ${theme.colors.text.secondary}`}>
                  2 saat önce
                </p>
              </div>
              <Star className={`w-5 h-5 ${theme.colors.text.muted}`} />
            </div>
          ))}
          
          {(!stats?.recentSpins || stats.recentSpins.length === 0) && (
            <div className={`col-span-full text-center ${theme.colors.text.muted} py-8`}>
              Henüz veri yok
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
