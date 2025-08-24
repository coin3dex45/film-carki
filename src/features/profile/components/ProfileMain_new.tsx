'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Settings, 
  Activity, 
  Heart, 
  Users, 
  Film,
  Edit3,
  Calendar,
  TrendingUp
} from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { GlassCard } from '@/shared/components/ui/GlassCard';
import { useProfile } from '../hooks/useProfile';
import { ProfileHeader } from './ProfileHeader';
import { ProfileStats } from './ProfileStats';
import { ProfileActivity } from './activity/ProfileActivity';
import { ProfileSettings } from './settings/ProfileSettings';

type TabType = 'overview' | 'activity' | 'settings';

export const ProfileMain: React.FC = () => {
  const { theme } = useTheme();
  const { profile, stats, loading, error } = useProfile();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const handleEditProfile = () => {
    setActiveTab('settings');
  };

  const handleEditAvatar = () => {
    // Avatar düzenleme modal'ını aç
    console.log('Avatar düzenleme');
  };

  const handleEditCover = () => {
    // Kapak fotoğrafı düzenleme modal'ını aç
    console.log('Kapak fotoğrafı düzenleme');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <GlassCard className="p-8 text-center max-w-md">
              <div className="text-red-400 mb-4">
                <User size={48} className="mx-auto" />
              </div>
              <h2 className="text-xl font-bold mb-2">Profil Yüklenemedi</h2>
              <p className="text-gray-400">{error || 'Bilinmeyen bir hata oluştu'}</p>
            </GlassCard>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Genel Bakış', icon: User },
    { id: 'activity', label: 'Aktivite', icon: Activity },
    { id: 'settings', label: 'Ayarlar', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        
        {/* Profil Header */}
        <div className="mb-8">
          <ProfileHeader 
            profile={profile} 
            stats={stats}
            onEditProfile={handleEditProfile}
            onEditAvatar={handleEditAvatar}
            onEditCover={handleEditCover}
          />
        </div>

        {/* Tab Navigation */}
        <div className="mb-6">
          <GlassCard className="p-4">
            <div className="flex space-x-1 overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <motion.button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      flex items-center space-x-2 px-6 py-3 rounded-xl transition-all duration-300 whitespace-nowrap font-medium
                      ${activeTab === tab.id 
                        ? `bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105` 
                        : `hover:bg-white/10 text-gray-600 dark:text-gray-300`
                      }
                    `}
                  >
                    <Icon size={18} />
                    <span>{tab.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </GlassCard>
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Hızlı İstatistikler */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="text-center"
                >
                  <GlassCard className="p-6">
                    <div className="flex items-center justify-center mb-3">
                      <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full">
                        <Film className="text-white" size={24} />
                      </div>
                    </div>
                    <span className="font-bold text-2xl text-gray-900 dark:text-white">
                      {stats?.totalSpins || 0}
                    </span>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Toplam Çark</p>
                  </GlassCard>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="text-center"
                >
                  <GlassCard className="p-6">
                    <div className="flex items-center justify-center mb-3">
                      <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-full">
                        <Calendar className="text-white" size={24} />
                      </div>
                    </div>
                    <span className="font-bold text-2xl text-gray-900 dark:text-white">
                      {stats?.monthlySpins || 0}
                    </span>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Bu Ay</p>
                  </GlassCard>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="text-center"
                >
                  <GlassCard className="p-6">
                    <div className="flex items-center justify-center mb-3">
                      <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full">
                        <Users className="text-white" size={24} />
                      </div>
                    </div>
                    <span className="font-bold text-2xl text-gray-900 dark:text-white">
                      {stats?.friendsCount || 0}
                    </span>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Arkadaş</p>
                  </GlassCard>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="text-center"
                >
                  <GlassCard className="p-6">
                    <div className="flex items-center justify-center mb-3">
                      <div className="p-3 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-full">
                        <TrendingUp className="text-white" size={24} />
                      </div>
                    </div>
                    <span className="font-bold text-2xl text-gray-900 dark:text-white">
                      {stats?.averageRating ? stats.averageRating.toFixed(1) : '0.0'}
                    </span>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Ort. Puan</p>
                  </GlassCard>
                </motion.div>
              </div>

              {/* İstatistikler Componenti */}
              <ProfileStats stats={stats} />
            </div>
          )}

          {activeTab === 'activity' && (
            <ProfileActivity />
          )}

          {activeTab === 'settings' && (
            <ProfileSettings 
              profile={profile}
              onProfileUpdate={() => {
                // Profil güncellendiğinde refresh et
                window.location.reload();
              }}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};
