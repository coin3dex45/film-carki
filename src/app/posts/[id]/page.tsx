'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { PostCard } from '@/features/social/components/PostCard';

export default function PostPage() {
  const { theme } = useTheme();
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${params.id}/single`);
        
        if (!response.ok) {
          if (response.status === 404) {
            setError('Gönderi bulunamadı');
          } else {
            setError('Gönderi yüklenirken bir hata oluştu');
          }
          return;
        }

        const data = await response.json();
        setPost(data.post);
      } catch (error) {
        console.error('Post yükleme hatası:', error);
        setError('Gönderi yüklenirken bir hata oluştu');
      } finally {
        setIsLoading(false);
      }
    };

    if (params.id) {
      fetchPost();
    }
  }, [params.id]);

  const handleBackClick = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/explore');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
          <p className={`text-sm ${theme.colors.text.secondary}`}>
            Gönderi yükleniyor...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`
            max-w-md w-full text-center p-8 rounded-2xl
            ${theme.colors.background.card}
            border border-red-500/20
          `}
        >
          <div className="w-16 h-16 mx-auto mb-4 bg-red-500/10 rounded-full flex items-center justify-center">
            <span className="text-2xl">😞</span>
          </div>
          <h2 className={`text-xl font-bold mb-2 ${theme.colors.text.primary}`}>
            Oops!
          </h2>
          <p className={`text-sm mb-6 ${theme.colors.text.secondary}`}>
            {error}
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleBackClick}
            className="w-full px-4 py-3 bg-purple-500 text-white rounded-lg font-medium hover:bg-purple-600 transition-colors"
          >
            Geri Dön
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme.colors.background.main}`}>
      {/* Header */}
      <div className={`
        sticky top-0 z-50 backdrop-blur-xl border-b
        ${theme.colors.background.card}
        border-purple-500/20
      `}>
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleBackClick}
              className={`
                p-2 rounded-full transition-colors
                ${theme.colors.background.hover}
                hover:${theme.colors.background.card}
                ${theme.colors.text.muted}
              `}
            >
              <ArrowLeft className="w-5 h-5" />
            </motion.button>
            <div>
              <h1 className={`text-lg font-bold ${theme.colors.text.primary}`}>
                Gönderi
              </h1>
              <p className={`text-sm ${theme.colors.text.secondary}`}>
                {post?.user.name} tarafından paylaşıldı
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {post && (
            <PostCard
              post={post}
              onLike={(postId) => console.log('Liked:', postId)}
              onComment={(postId) => console.log('Commented:', postId)}
              onShare={(postId) => console.log('Shared:', postId)}
            />
          )}
        </motion.div>

        {/* SEO Metadata */}
        <div className="mt-8 p-4 rounded-lg bg-gray-500/5 border border-gray-500/10">
          <p className={`text-xs ${theme.colors.text.muted} text-center`}>
            Film Çarkı&apos;nda bu gönderiyi keşfedin ve film/dizi önerilerini paylaşın!
          </p>
        </div>
      </div>
    </div>
  );
}
