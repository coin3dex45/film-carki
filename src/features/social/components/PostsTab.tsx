'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/core/config/ThemeContext';
import { PostCard } from './PostCard';
import { Plus, Users, Clock, TrendingUp } from 'lucide-react';

interface Post {
  id: string;
  content?: string;
  mediaTitle?: string;
  mediaType?: 'movie' | 'tv' | 'book';
  mediaImageUrl?: string;
  mediaRating?: number;
  mediaYear?: number;
  mediaOverview?: string;
  mediaGenres?: string[];
  mediaCast?: string[];
  mediaDirector?: string;
  mediaCreator?: string;
  mediaSeasons?: number;
  mediaEpisodes?: number;
  mediaRuntime?: number;
  mediaLanguage?: string;
  mediaCountry?: string;
  mediaAuthors?: string[];
  mediaPublisher?: string;
  mediaPageCount?: number;
  mediaIsbn?: string;
  mediaCategories?: string[];
  user: {
    id: string;
    name: string;
    profileImage?: string;
  };
  createdAt: Date;
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
}

interface PostsTabProps {
  theme: any;
}

export const PostsTab: React.FC<PostsTabProps> = ({ theme }) => {
  const { data: session } = useSession();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'friends' | 'trending' | 'recent'>('all');

  useEffect(() => {
    fetchPosts();
  }, [filter, session]);

  const fetchPosts = async () => {
    if (!session?.user?.id) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/posts?filter=${filter}`);
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error('Posts yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = (postId: string) => {
    // Bu fonksiyon PostCard içinde hallediliyor
    console.log('Post beğenildi:', postId);
  };

  const handleComment = (postId: string) => {
    console.log('Post yorumlandı:', postId);
  };

  const handleShare = (postId: string) => {
    console.log('Post paylaşıldı:', postId);
  };

  const filterButtons = [
    { key: 'all', label: 'Tümü', icon: Users },
    { key: 'friends', label: 'Arkadaşlar', icon: Users },
    { key: 'trending', label: 'Popüler', icon: TrendingUp },
    { key: 'recent', label: 'Yeni', icon: Clock },
  ];

  return (
    <div className="space-y-6">
      {/* Filter Buttons */}
      <div className={`${theme.colors.background.card} rounded-xl p-4`}>
        <div className="flex flex-wrap gap-2">
          {filterButtons.map(({ key, label, icon: Icon }) => (
            <motion.button
              key={key}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setFilter(key as typeof filter)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                filter === key
                  ? 'bg-purple-500 text-white shadow-lg'
                  : `${theme.colors.background.hover} ${theme.colors.text.secondary} hover:${theme.colors.background.card}`
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Create Post Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`w-full ${theme.colors.background.card} rounded-xl p-6 border-2 border-dashed ${theme.colors.background.hover} ${theme.colors.text.muted} hover:border-purple-500 hover:text-purple-500 transition-all text-center`}
      >
        <div className="flex items-center justify-center space-x-3">
          <Plus className="w-6 h-6" />
          <span className="text-lg font-medium">Yeni Gönderi Oluştur</span>
        </div>
        <p className="mt-2 text-sm opacity-70">
          Beğendiğiniz filmleri, dizileri ve kitapları paylaşın
        </p>
      </motion.button>

      {/* Posts List */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`${theme.colors.background.card} rounded-xl p-6 animate-pulse`}
              >
                <div className="flex space-x-4">
                  <div className="w-12 h-12 rounded-full bg-gray-300 dark:bg-gray-600"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/4"></div>
                    <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-1/2"></div>
                    <div className="h-20 bg-gray-300 dark:bg-gray-600 rounded"></div>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        ) : posts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${theme.colors.background.card} rounded-xl p-12 text-center`}
          >
            <Users className={`w-16 h-16 mx-auto mb-4 ${theme.colors.text.muted}`} />
            <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-2`}>
              Henüz Gönderi Yok
            </h3>
            <p className={`${theme.colors.text.secondary} mb-6`}>
              {filter === 'friends' 
                ? 'Arkadaşlarınızın henüz gönderisi bulunmuyor.'
                : 'İlk gönderiyi siz oluşturun!'
              }
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-purple-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-600 transition-colors"
            >
              Gönderi Oluştur
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={handleLike}
                onComment={handleComment}
                onShare={handleShare}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
