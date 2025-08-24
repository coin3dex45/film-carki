'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Users, TrendingUp, Star, Plus } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { useSession } from 'next-auth/react';
import { PostCard } from '@/features/social/components/PostCard';
import { CreatePostForm } from '@/features/social/components/CreatePostForm';

export default function ExplorePage() {
  const { theme } = useTheme();
  const { data: session } = useSession();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'feed' | 'trending' | 'friends'>('feed');
  const [showCreatePost, setShowCreatePost] = useState(false);

  useEffect(() => {
    loadPosts();
  }, [activeTab]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      // Feed: Tüm genel postlar, Trending: Popüler postlar, Friends: Arkadaş postları
      const response = await fetch(`/api/posts?type=${activeTab}&limit=20`);
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error('Postlar yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = () => {
    loadPosts();
  };

  const handleLike = async (postId: string) => {
    // PostCard kendi state'ini yönetiyor, burada bir şey yapmaya gerek yok
    console.log('Post beğenildi:', postId);
  };

  const handleComment = (postId: string) => {
    // Yorum modalını aç (şimdilik console log)
    console.log('Comment on post:', postId);
  };

  const handleShare = (postId: string) => {
    // Paylaş modalını aç (şimdilik console log)
    console.log('Share post:', postId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className={`text-lg text-center ${theme.colors.text.primary}`}>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          Yükleniyor...
        </div>
      </div>
    );
  }

  const TabButton = ({ id, label, icon: Icon, isActive }: any) => (
    <motion.button
      onClick={() => setActiveTab(id)}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`
        flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all
        ${isActive
          ? 'bg-gradient-to-r from-purple-500 to-violet-600 text-white shadow-lg'
          : `${theme.colors.text.secondary} hover:${theme.colors.text.primary} ${theme.colors.background.hover}`
        }
      `}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </motion.button>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className={`text-4xl font-bold mb-2 ${theme.colors.text.primary}`}>
          Keşfet
        </h1>
        <p className={`text-lg ${theme.colors.text.secondary}`}>
          Arkadaşlarınızın ve topluluk paylaşımlarını keşfedin
        </p>
      </motion.div>

      {/* Navigation Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className={`${theme.colors.background.card} rounded-xl p-2 flex gap-2`}
      >
        <TabButton 
          id="feed" 
          label="Ana Akış" 
          icon={TrendingUp} 
          isActive={activeTab === 'feed'} 
        />
        <TabButton 
          id="trending" 
          label="Popüler" 
          icon={Star} 
          isActive={activeTab === 'trending'} 
        />
        <TabButton 
          id="friends" 
          label="Arkadaşlar" 
          icon={Users} 
          isActive={activeTab === 'friends'} 
        />
      </motion.div>

      {/* Create Post Section */}
      {session?.user && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`${theme.colors.background.card} rounded-xl p-6 ${theme.colors.background.hover} transition-all duration-300`}
        >
          {showCreatePost ? (
            <CreatePostForm 
              onPostCreated={() => {
                handlePostCreated();
                setShowCreatePost(false);
              }}
              onClose={() => setShowCreatePost(false)}
            />
          ) : (
            <motion.div
              whileHover={{ scale: 1.01 }}
              onClick={() => setShowCreatePost(true)}
              className={`
                cursor-pointer border-2 border-dashed border-purple-500/30 rounded-xl p-6
                hover:border-purple-500/50 transition-all duration-300
              `}
            >
              <div className="flex items-center justify-center space-x-3">
                <div className="p-3 rounded-lg bg-gradient-to-r from-purple-500 to-violet-600">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className={`font-semibold ${theme.colors.text.primary}`}>
                    Yeni Paylaşım
                  </h3>
                  <p className={`text-sm ${theme.colors.text.secondary}`}>
                    Ne düşünüyorsun? Arkadaşlarınla paylaş!
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Posts Feed */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-6"
      >
        {posts.length > 0 ? (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onLike={handleLike}
              onComment={handleComment}
              onShare={handleShare}
            />
          ))
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.01 }}
            className={`${theme.colors.background.card} rounded-xl p-12 text-center ${theme.colors.background.hover} transition-all duration-300`}
          >
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-500 to-violet-600 rounded-full flex items-center justify-center shadow-lg">
              <Search className="w-8 h-8 text-white" />
            </div>
            <h3 className={`text-xl font-semibold mb-2 ${theme.colors.text.primary}`}>
              Henüz paylaşım bulunmuyor
            </h3>
            <p className={`${theme.colors.text.secondary} mb-4`}>
              İlk paylaşımı siz yaparak topluluk oluşturmaya başlayın!
            </p>
            {session && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowCreatePost(true)}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-violet-600 text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-200"
              >
                İlk Paylaşımı Yap
              </motion.button>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
