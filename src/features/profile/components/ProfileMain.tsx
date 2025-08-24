'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/core/config/ThemeContext';
import { useToast } from '@/shared/components/ui/Toast';
import { 
  FileText, 
  Library, 
  User, 
  Camera, 
  Film, 
  Tv, 
  Book, 
  Users,
  MessageCircle,
  Upload,
  Plus
} from 'lucide-react';

import { PostCard } from '@/features/social/components/PostCard';
import { CreatePostForm } from '@/features/social/components/CreatePostForm';
import { LibraryTab } from './LibraryTab';
import type { ProfileData, ProfileStats as ProfileStatsType } from '../types';

interface ProfileMainProps {
  userId?: string; // Başka kullanıcının profilini görüntülemek için
}

export const ProfileMain: React.FC<ProfileMainProps> = ({ userId }) => {
  const { theme } = useTheme();
  const { data: session } = useSession();
  const { success, error: showError } = useToast();
  
  const [activeTab, setActiveTab] = useState<'posts' | 'library'>('posts');
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [profileStats, setProfileStats] = useState<any | null>(null);
  const [userPosts, setUserPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [uploading, setUploading] = useState(false);

  const isOwnProfile = !userId || userId === session?.user?.id;

  useEffect(() => {
    const loadAllData = async () => {
      if (session?.user || userId) {
        setLoading(true);
        try {
          await Promise.all([
            loadProfileData(),
            loadProfileStats(),
            loadUserPosts()
          ]);
        } catch (error) {
          console.error('Veri yükleme hatası:', error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    loadAllData();
  }, [session, userId]);

  const loadProfileData = async () => {
    try {
      const targetUserId = userId || session?.user?.id;
      console.log('Loading profile for userId:', targetUserId);
      const response = await fetch(`/api/profile/${targetUserId}`);
      console.log('Profile API response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('Profile data received:', data);
        setProfileData(data.profile);
      } else {
        console.log('Profile API failed, using fallback data');
        // Fallback data
        setProfileData({
          id: targetUserId || '1',
          username: session?.user?.email?.split('@')[0] || 'user',
          name: session?.user?.name || null,
          email: session?.user?.email || '',
          bio: 'Film ve dizi tutkunu',
          avatar: null,
          coverPhoto: null,
          theme: 'default',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date()
        });
      }
    } catch (error) {
      console.error('Profil verileri yüklenemedi:', error);
      showError('Profil verileri yüklenemedi');
    }
  };

  const loadProfileStats = async () => {
    try {
      const targetUserId = userId || session?.user?.id;
      const response = await fetch(`/api/profile/${targetUserId}/stats`);
      if (response.ok) {
        const data = await response.json();
        setProfileStats(data.stats);
      } else {
        // Mock data
        setProfileStats({
          mediaCount: {
            movies: 42,
            tvShows: 28,
            books: 15
          },
          recommendationsGiven: 23,
          recommendationsReceived: 18,
          friendsCount: 12,
          postsCount: 8
        });
      }
    } catch (error) {
      console.error('İstatistikler yüklenemedi:', error);
    }
  };

  const loadUserPosts = async () => {
    try {
      const targetUserId = userId || session?.user?.id;
      const response = await fetch(`/api/posts?userId=${targetUserId}`);
      if (response.ok) {
        const data = await response.json();
        setUserPosts(data.posts || []);
      }
    } catch (error) {
      console.error('Postlar yüklenemedi:', error);
    }
  };

  const handleProfileImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Dosya boyutu kontrolü (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showError('Dosya boyutu 5MB\'dan küçük olmalıdır');
      return;
    }

    // Dosya türü kontrolü
    if (!file.type.startsWith('image/')) {
      showError('Sadece resim dosyaları yüklenebilir');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'profile');

      const response = await fetch('/api/profile/upload', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        setProfileData(prev => prev ? { ...prev, avatar: data.url } : null);
        success('Profil resmi başarıyla güncellendi!');
      } else {
        throw new Error('Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      showError('Profil resmi yüklenemedi');
    } finally {
      setUploading(false);
    }
  };

  const handlePostCreated = () => {
    loadUserPosts();
    setShowCreatePost(false);
  };

  const ProfileHeader = () => (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${theme.colors.background.card} rounded-xl p-6 ${theme.colors.background.hover} transition-all duration-300`}
    >
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        {/* Avatar ve Temel Bilgiler */}
        <div className="flex items-center space-x-6">
          {/* Avatar */}
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="relative flex-shrink-0"
          >
            {profileData?.avatar ? (
              <img
                src={profileData.avatar}
                alt={profileData.name || profileData.username}
                className="w-24 h-24 rounded-full border-3 border-purple-500/30 object-cover shadow-lg"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 border-3 border-purple-500/30 flex items-center justify-center shadow-lg">
                <User className="w-12 h-12 text-white" />
              </div>
            )}
            
            {/* Upload Button - sadece kendi profili için */}
            {isOwnProfile && (
              <motion.label
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="absolute -bottom-2 -right-2 w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center cursor-pointer shadow-lg hover:bg-purple-600 transition-colors"
              >
                {uploading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Camera className="w-4 h-4 text-white" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfileImageUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </motion.label>
            )}
          </motion.div>

          {/* İsim ve İstatistikler */}
          <div className="space-y-3">
            <div>
              <h1 className={`text-3xl font-bold ${theme.colors.text.primary}`}>
                {profileData?.name || profileData?.username}
              </h1>
              <p className={`text-lg ${theme.colors.text.secondary}`}>
                @{profileData?.username}
              </p>
              {profileData?.bio && (
                <p className={`${theme.colors.text.primary} mt-2 max-w-md`}>
                  {profileData.bio}
                </p>
              )}
            </div>

            {/* İstatistikler */}
            {profileStats && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-2">
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 mb-1">
                    <Film className="w-4 h-4 text-purple-500" />
                    <span className={`text-2xl font-bold ${theme.colors.text.primary}`}>
                      {profileStats.mediaCount?.movies || 0}
                    </span>
                  </div>
                  <span className={`text-xs ${theme.colors.text.secondary}`}>Film</span>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 mb-1">
                    <Tv className="w-4 h-4 text-blue-500" />
                    <span className={`text-2xl font-bold ${theme.colors.text.primary}`}>
                      {profileStats.mediaCount?.tvShows || 0}
                    </span>
                  </div>
                  <span className={`text-xs ${theme.colors.text.secondary}`}>Dizi</span>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 mb-1">
                    <Book className="w-4 h-4 text-green-500" />
                    <span className={`text-2xl font-bold ${theme.colors.text.primary}`}>
                      {profileStats.mediaCount?.books || 0}
                    </span>
                  </div>
                  <span className={`text-xs ${theme.colors.text.secondary}`}>Kitap</span>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 mb-1">
                    <MessageCircle className="w-4 h-4 text-orange-500" />
                    <span className={`text-2xl font-bold ${theme.colors.text.primary}`}>
                      {profileStats.recommendationsGiven || 0}
                    </span>
                  </div>
                  <span className={`text-xs ${theme.colors.text.secondary}`}>Öneri</span>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 mb-1">
                    <Users className="w-4 h-4 text-pink-500" />
                    <span className={`text-2xl font-bold ${theme.colors.text.primary}`}>
                      {profileStats.friendsCount || 0}
                    </span>
                  </div>
                  <span className={`text-xs ${theme.colors.text.secondary}`}>Arkadaş</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  if (loading || !profileData) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className={`text-lg text-center ${theme.colors.text.primary}`}>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          Profil yükleniyor...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Profile Header */}
      <ProfileHeader />

      {/* Navigation Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`${theme.colors.background.card} rounded-xl p-2 flex gap-2`}
      >
        {[
          { id: 'posts', label: 'Gönderilerim', icon: FileText },
          { id: 'library', label: 'Kütüphanem', icon: Library }
        ].map(tab => (
          <motion.button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all
              ${activeTab === tab.id
                ? 'bg-gradient-to-r from-purple-500 to-violet-600 text-white shadow-lg'
                : `${theme.colors.text.secondary} hover:${theme.colors.text.primary} ${theme.colors.background.hover}`
              }
            `}
          >
            <tab.icon className="w-5 h-5" />
            <span>{tab.label}</span>
          </motion.button>
        ))}
      </motion.div>

      {/* Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'posts' && (
          <div className="space-y-6">
            {/* Create Post Button - sadece kendi profili için */}
            {isOwnProfile && (
              <div className="space-y-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowCreatePost(!showCreatePost)}
                  className={`w-full ${theme.colors.background.card} rounded-xl p-6 border-2 border-dashed ${theme.colors.background.hover} ${theme.colors.text.muted} hover:border-purple-500 hover:text-purple-500 transition-all text-center`}
                >
                  <div className="flex items-center justify-center space-x-3">
                    <Plus className="w-6 h-6" />
                    <span className="text-lg font-medium">
                      {showCreatePost ? 'Gönder Oluşturmayı İptal Et' : 'Yeni Gönderi Oluştur'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm opacity-70">
                    Beğendiğiniz filmleri, dizileri ve kitapları paylaşın
                  </p>
                </motion.button>

                {/* Inline Create Post Form */}
                {showCreatePost && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`${theme.colors.background.card} rounded-xl p-6 space-y-4 border-2 border-purple-500/20`}
                  >
                    <CreatePostForm
                      onPostCreated={handlePostCreated}
                      onClose={() => setShowCreatePost(false)}
                      inline={true}
                    />
                  </motion.div>
                )}
              </div>
            )}

            {/* Posts List */}
            {userPosts.length === 0 ? (
              <motion.div
                className={`${theme.colors.background.card} rounded-xl p-12 text-center`}
              >
                <FileText className={`w-16 h-16 mx-auto mb-4 ${theme.colors.text.muted}`} />
                <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-2`}>
                  {isOwnProfile ? 'Henüz Gönderi Yok' : 'Bu kullanıcının gönderisi yok'}
                </h3>
                <p className={`${theme.colors.text.secondary} mb-6`}>
                  {isOwnProfile 
                    ? 'İlk gönderiyi siz oluşturun!'
                    : 'Bu kullanıcı henüz bir gönderi paylaşmamış.'
                  }
                </p>
                {isOwnProfile && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowCreatePost(true)}
                    className="bg-purple-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-600 transition-colors"
                  >
                    Gönderi Oluştur
                  </motion.button>
                )}
              </motion.div>
            ) : (
              <div className="space-y-6">
                {userPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onLike={(postId) => console.log('Liked:', postId)}
                    onComment={(postId) => console.log('Commented:', postId)}
                    onShare={(postId) => console.log('Shared:', postId)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
        
        {activeTab === 'library' && (
          <LibraryTab theme={theme} userId={userId} />
        )}
      </motion.div>

      {/* Modals - sadece modal mode için gerekli */}
    </div>
  );
};
