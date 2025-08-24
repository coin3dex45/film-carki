'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Edit3, 
  Calendar, 
  Mail, 
  Users,
  Film,
  Tv,
  Book,
  Star
} from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { ProfileData, ProfileStats } from '../types';

interface ProfileHeaderProps {
  profile: ProfileData;
  stats: ProfileStats | null;
  onEditProfile?: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({ 
  profile, 
  stats,
  onEditProfile
}) => {
  const { theme } = useTheme();
  
  const formatDate = (date: Date | string) => {
    return new Intl.DateTimeFormat('tr-TR', {
      year: 'numeric',
      month: 'long'
    }).format(new Date(date));
  };

  const StatCard = ({ icon: Icon, title, value, description, color }: any) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`${theme.colors.background.card} rounded-xl p-4 ${theme.colors.background.hover} transition-all duration-300`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2 rounded-lg bg-gradient-to-r ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className={`text-xl font-bold ${theme.colors.text.primary}`}>
          {value}
        </div>
      </div>
      <h3 className={`font-semibold ${theme.colors.text.primary} mb-1 text-sm`}>
        {title}
      </h3>
      <p className={`text-xs ${theme.colors.text.secondary}`}>
        {description}
      </p>
    </motion.div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${theme.colors.background.card} rounded-xl p-6 ${theme.colors.background.hover} transition-all duration-300`}
    >
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-6">
        {/* Avatar ve Temel Bilgiler */}
        <div className="flex items-center space-x-4">
          {/* Avatar */}
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex-shrink-0"
          >
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.name || profile.username}
                className="w-20 h-20 rounded-full border-2 border-purple-500/30 object-cover shadow-lg"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 border-2 border-purple-500/30 flex items-center justify-center shadow-lg">
                <span className="text-white text-2xl font-bold">
                  {profile.name?.charAt(0).toUpperCase() || profile.username.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {/* İsim ve Bilgiler */}
          <div>
            <h1 className="text-2xl font-bold text-theme-primary">
              {profile.name || profile.username}
            </h1>
            <p className="text-theme-secondary">
              @{profile.username}
            </p>
            {profile.bio && (
              <p className="text-theme-primary mt-2 max-w-md">
                {profile.bio}
              </p>
            )}
          </div>
        </div>

        {/* Edit Butonu */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onEditProfile}
          className="flex items-center space-x-2 px-4 py-2 bg-theme-secondary hover:bg-theme-card rounded-lg border border-theme transition-colors text-theme-primary"
        >
          <Edit3 size={16} />
          <span>Profili Düzenle</span>
        </motion.button>
      </div>

      {/* İstatistikler ve Bilgiler */}
      <div className="mt-6 pt-6 border-t border-theme">
        <div className="flex flex-wrap items-center gap-6 text-sm text-theme-secondary">
          
          {/* Katılma Tarihi */}
          <div className="flex items-center space-x-2">
            <Calendar size={16} />
            <span>{formatDate(profile.createdAt)} tarihinde katıldı</span>
          </div>

          {/* Email */}
          <div className="flex items-center space-x-2">
            <Mail size={16} />
            <span>{profile.email}</span>
          </div>

          {/* Arkadaş Sayısı */}
          {stats && (
            <div className="flex items-center space-x-2">
              <Users size={16} />
              <span>{stats.friendsCount} arkadaş</span>
            </div>
          )}

          {/* Toplam Çark */}
          {stats && (
            <div className="flex items-center space-x-2">
              <Film size={16} />
              <span>{stats.totalSpins} çark</span>
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
};
