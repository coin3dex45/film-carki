'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Edit, Save } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { useToast } from '@/shared/components/ui/Toast';

interface PostEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: {
    id: string;
    content: string;
    user: {
      id: string;
      name: string;
    };
  };
  onSuccess?: (updatedPost: any) => void;
}

export const PostEditModal: React.FC<PostEditModalProps> = ({
  isOpen,
  onClose,
  post,
  onSuccess,
}) => {
  const { theme } = useTheme();
  const toast = useToast();
  const [content, setContent] = useState(post.content || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setContent(post.content || '');
    }
  }, [isOpen, post.content]);

  const handleSubmit = async () => {
    if (!content.trim()) {
      toast.error('Gönderi içeriği boş olamaz');
      return;
    }

    if (content.trim() === post.content.trim()) {
      toast.info('Herhangi bir değişiklik yapılmadı');
      onClose();
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: content.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Düzenleme başarısız');
      }

      const data = await response.json();
      toast.success('Gönderi başarıyla güncellendi');
      
      if (onSuccess) {
        onSuccess(data.post);
      }
      
      onClose();
    } catch (error) {
      console.error('Post düzenleme hatası:', error);
      toast.error('Gönderi düzenlenirken bir hata oluştu');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setContent(post.content || '');
    onClose();
  };

  const hasChanges = content.trim() !== post.content.trim();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className={`
              relative w-full max-w-lg max-h-[90vh] overflow-hidden
              ${theme.colors.background.card} 
              border border-purple-500/20 
              rounded-2xl shadow-2xl backdrop-blur-xl
            `}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-purple-500/20">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-500/10 rounded-full">
                  <Edit className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <h2 className={`text-lg font-bold ${theme.colors.text.primary}`}>
                    Gönderiyi Düzenle
                  </h2>
                  <p className={`text-sm ${theme.colors.text.secondary}`}>
                    Gönderi içeriğinizi güncelleyin
                  </p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleClose}
                disabled={isSubmitting}
                className={`
                  p-2 rounded-full transition-colors
                  ${theme.colors.background.hover}
                  hover:${theme.colors.background.card}
                  ${theme.colors.text.muted}
                  ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Content */}
            <div className="p-6">
              {/* Author Info */}
              <div className="flex items-center space-x-3 mb-4">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center
                  ${theme.colors.background.glass}
                `}>
                  <span className="text-sm font-medium">
                    {post.user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className={`font-semibold ${theme.colors.text.primary}`}>
                    {post.user.name}
                  </p>
                  <p className={`text-xs ${theme.colors.text.secondary}`}>
                    Gönderi düzenleniyor
                  </p>
                </div>
              </div>

              {/* Edit Form */}
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${theme.colors.text.primary}`}>
                    İçerik
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Gönderi içeriğinizi yazın..."
                    maxLength={2000}
                    className={`
                      w-full px-4 py-3 rounded-lg border resize-none
                      ${theme.colors.background.card}
                      ${theme.colors.text.primary}
                      border-purple-500/20
                      focus:outline-none focus:ring-2 focus:ring-purple-500/50
                      placeholder:${theme.colors.text.muted}
                    `}
                    rows={8}
                    autoFocus
                  />
                  <div className="flex justify-between items-center mt-2">
                    <p className={`text-xs ${theme.colors.text.muted}`}>
                      {content.length}/2000 karakter
                    </p>
                    {hasChanges && (
                      <p className="text-xs text-amber-500">
                        * Değişiklikler kaydedilmedi
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className={`
              flex space-x-3 p-6 border-t ${theme.colors.background.hover}
            `}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleClose}
                disabled={isSubmitting}
                className={`
                  flex-1 px-4 py-3 rounded-lg font-medium transition-colors
                  ${theme.colors.background.hover}
                  ${theme.colors.text.primary}
                  hover:${theme.colors.background.card}
                  ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                {hasChanges ? 'İptal' : 'Kapat'}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={!content.trim() || !hasChanges || isSubmitting}
                className={`
                  flex-1 px-4 py-3 rounded-lg font-medium transition-colors
                  flex items-center justify-center space-x-2
                  ${content.trim() && hasChanges && !isSubmitting
                    ? 'bg-purple-500 text-white hover:bg-purple-600'
                    : 'bg-gray-500/20 text-gray-500 cursor-not-allowed'
                  }
                `}
              >
                <Save className="w-4 h-4" />
                <span>{isSubmitting ? 'Kaydediliyor...' : 'Kaydet'}</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
