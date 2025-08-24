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

export const ProfileHeaderNew: React.FC<ProfileHeaderProps> = ({ 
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
          </motion.div>

          {/* İsim ve Bilgiler */}
          <div>
            <h1 className={`text-2xl font-bold ${theme.colors.text.primary}`}>
              {profile.name || profile.username}
            </h1>
            <p className={theme.colors.text.secondary}>
              @{profile.username}
            </p>
            {profile.bio && (
              <p className={`${theme.colors.text.primary} mt-2 max-w-md`}>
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
          className={`flex items-center space-x-2 px-4 py-2 ${theme.colors.background.hover} rounded-lg border transition-colors ${theme.colors.text.primary}`}
        >
          <Edit3 size={16} />
          <span>Profili Düzenle</span>
        </motion.button>
      </div>

      {/* İstatistikler Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`${theme.colors.background.hover} rounded-xl p-4 transition-all duration-300`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600">
              <Film className="w-4 h-4 text-white" />
            </div>
            <div className={`text-lg font-bold ${theme.colors.text.primary}`}>
              {stats?.totalSpins || 0}
            </div>
          </div>
          <h3 className={`font-medium ${theme.colors.text.primary} text-sm`}>
            Toplam Çark
          </h3>
          <p className={`text-xs ${theme.colors.text.secondary}`}>
            Çevirme sayısı
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`${theme.colors.background.hover} rounded-xl p-4 transition-all duration-300`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-violet-600">
              <Users className="w-4 h-4 text-white" />
            </div>
            <div className={`text-lg font-bold ${theme.colors.text.primary}`}>
              {stats?.friendsCount || 0}
            </div>
          </div>
          <h3 className={`font-medium ${theme.colors.text.primary} text-sm`}>
            Arkadaşlar
          </h3>
          <p className={`text-xs ${theme.colors.text.secondary}`}>
            Toplam arkadaş
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`${theme.colors.background.hover} rounded-xl p-4 transition-all duration-300`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600">
              <Star className="w-4 h-4 text-white" />
            </div>
            <div className={`text-lg font-bold ${theme.colors.text.primary}`}>
              0
            </div>
          </div>
          <h3 className={`font-medium ${theme.colors.text.primary} text-sm`}>
            Favoriler
          </h3>
          <p className={`text-xs ${theme.colors.text.secondary}`}>
            Beğenilen filmler
          </p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className={`${theme.colors.background.hover} rounded-xl p-4 transition-all duration-300`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-r from-red-500 to-pink-600">
              <Book className="w-4 h-4 text-white" />
            </div>
            <div className={`text-lg font-bold ${theme.colors.text.primary}`}>
              0
            </div>
          </div>
          <h3 className={`font-medium ${theme.colors.text.primary} text-sm`}>
            İzleme Listesi
          </h3>
          <p className={`text-xs ${theme.colors.text.secondary}`}>
            Sonra izlenecek
          </p>
        </motion.div>
      </div>

      {/* Ek Bilgiler */}
      <div className={`mt-6 pt-6 border-t ${theme.colors.background.hover}`}>
        <div className={`flex flex-wrap items-center gap-6 text-sm ${theme.colors.text.secondary}`}>
          <div className="flex items-center space-x-2">
            <Mail size={16} />
            <span>{profile.email}</span>
          </div>
          {profile.createdAt && (
            <div className="flex items-center space-x-2">
              <Calendar size={16} />
              <span>{formatDate(profile.createdAt)} tarihinde katıldı</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
