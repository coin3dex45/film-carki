'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Edit3, 
  Camera, 
  Calendar, 
  Mail, 
  Users,
  MapPin,
  Link as LinkIcon,
  Settings
} from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { GlassCard } from '@/shared/components/ui/GlassCard';
import { ProfileData, ProfileStats } from '../types';

interface ProfileHeaderProps {
  profile: ProfileData;
  stats: ProfileStats | null;
  onEditProfile?: () => void;
  onEditAvatar?: () => void;
  onEditCover?: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({ 
  profile, 
  stats,
  onEditProfile,
  onEditAvatar,
  onEditCover
}) => {
  const { theme } = useTheme();
  const [isHoveringAvatar, setIsHoveringAvatar] = useState(false);
  const [isHoveringCover, setIsHoveringCover] = useState(false);

  const formatDate = (date: Date | string) => {
    return new Intl.DateTimeFormat('tr-TR', {
      year: 'numeric',
      month: 'long'
    }).format(new Date(date));
  };

  const defaultCoverImage = `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.accent} 100%)`;
  const coverImage = profile.coverPhoto || defaultCoverImage;

  return (
    <div className="relative">
      {/* Kapak Fotoğrafı */}
      <div 
        className="relative h-48 md:h-64 rounded-t-2xl overflow-hidden group cursor-pointer"
        onMouseEnter={() => setIsHoveringCover(true)}
        onMouseLeave={() => setIsHoveringCover(false)}
        onClick={onEditCover}
        style={{
          background: profile.coverPhoto 
            ? `url(${profile.coverPhoto}) center/cover` 
            : defaultCoverImage
        }}
      >
        {/* Kapak Fotoğrafı Overlay */}
        <div className="absolute inset-0 bg-black/20" />
        
        {/* Kapak Fotoğrafı Edit Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHoveringCover ? 1 : 0 }}
          className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm rounded-full p-2 text-white"
        >
          <Camera size={16} />
        </motion.div>
        
        {/* Gradient Overlay Alt Kısım */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/60 to-transparent" />
      </div>

      {/* Ana Profil Kartı */}
      <GlassCard className="relative -mt-16 mx-4 md:mx-6">
        <div className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-end space-y-4 md:space-y-0 md:space-x-6">
            
            {/* Avatar */}
            <div 
              className="relative group cursor-pointer -mt-8"
              onMouseEnter={() => setIsHoveringAvatar(true)}
              onMouseLeave={() => setIsHoveringAvatar(false)}
              onClick={onEditAvatar}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="relative"
              >
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={profile.username}
                    className="w-32 h-32 rounded-full object-cover border-4 border-white/20 shadow-xl"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-400 to-purple-600 border-4 border-white/20 shadow-xl flex items-center justify-center">
                    <span className="text-white text-3xl font-bold">
                      {profile.name?.charAt(0).toUpperCase() || profile.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                
                {/* Avatar Edit Overlay */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isHoveringAvatar ? 1 : 0 }}
                  className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center"
                >
                  <Camera className="text-white" size={20} />
                </motion.div>
              </motion.div>
            </div>

            {/* Profil Bilgileri */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="mb-4 md:mb-0">
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                    {profile.name || profile.username}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-300 text-lg">
                    @{profile.username}
                  </p>
                  {profile.bio && (
                    <p className="text-gray-700 dark:text-gray-300 mt-2 max-w-2xl">
                      {profile.bio}
                    </p>
                  )}
                </div>

                {/* Edit Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onEditProfile}
                  className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg border border-white/20 transition-colors"
                >
                  <Edit3 size={16} />
                  <span>Profili Düzenle</span>
                </motion.button>
              </div>
            </div>
          </div>

          {/* İstatistikler ve Bilgiler */}
          <div className="mt-6 pt-6 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600 dark:text-gray-300">
              
              {/* Katılma Tarihi */}
              <div className="flex items-center space-x-2">
                <Calendar size={16} />
                <span>{formatDate(profile.createdAt)} tarihinde katıldı</span>
              </div>

              {/* Email (Sadece kendi profilinde) */}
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
                  <div className="w-4 h-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
                  <span>{stats.totalSpins} çark</span>
                </div>
              )}
            </div>

            {/* Hızlı İstatistikler */}
            {stats && (
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="text-center p-3 bg-white/5 rounded-lg"
                >
                  <div className="text-xl font-bold text-blue-500">{stats.totalSpins}</div>
                  <div className="text-xs text-gray-500">Toplam Çark</div>
                </motion.div>
                
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="text-center p-3 bg-white/5 rounded-lg"
                >
                  <div className="text-xl font-bold text-green-500">{stats.monthlySpins}</div>
                  <div className="text-xs text-gray-500">Bu Ay</div>
                </motion.div>
                
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="text-center p-3 bg-white/5 rounded-lg"
                >
                  <div className="text-xl font-bold text-purple-500">{stats.friendsCount}</div>
                  <div className="text-xs text-gray-500">Arkadaş</div>
                </motion.div>
                
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="text-center p-3 bg-white/5 rounded-lg"
                >
                  <div className="text-xl font-bold text-yellow-500">
                    {stats.averageRating ? stats.averageRating.toFixed(1) : '0.0'}
                  </div>
                  <div className="text-xs text-gray-500">Ort. Puan</div>
                </motion.div>
              </div>
            )}
          </div>
        </div>
      </GlassCard>
    </div>
  );
};
