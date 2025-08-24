'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Edit, Save } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { useToast } from '@/shared/components/ui/Toast';

interface EditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: {
    id: string;
    content: string;
    user: {
      name: string;
    };
  };
  onUpdate: (updatedPost: any) => void;
}

export const EditPostModal: React.FC<EditPostModalProps> = ({
  isOpen,
  onClose,
  post,
  onUpdate,
}) => {
  const { theme } = useTheme();
  const toast = useToast();
  const [content, setContent] = useState(post.content);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim()) {
      toast.warning('Gönderi içeriği boş olamaz');
      return;
    }

    if (content.trim() === post.content.trim()) {
      toast.info('Herhangi bir değişiklik yapılmadı');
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
        throw new Error(errorData.error || 'Gönderi güncellenemedi');
      }

      const data = await response.json();
      toast.success('Gönderi başarıyla güncellendi');
      onUpdate(data.post);
      onClose();
    } catch (error) {
      console.error('Post güncelleme hatası:', error);
      toast.error(error instanceof Error ? error.message : 'Gönderi güncellenirken bir hata oluştu');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (content.trim() !== post.content.trim()) {
      if (confirm('Değişiklikler kaydedilmedi. Çıkmak istediğinizden emin misiniz?')) {
        setContent(post.content);
        onClose();
      }
    } else {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className={`
              w-full max-w-2xl ${theme.colors.background.card} 
              border border-purple-500/20 rounded-2xl shadow-2xl
              backdrop-blur-xl max-h-[90vh] overflow-hidden
            `}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-purple-500/20">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-purple-500/20 rounded-full">
                  <Edit className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <h2 className={`text-xl font-bold ${theme.colors.text.primary}`}>
                    Gönderiyi Düzenle
                  </h2>
                  <p className={`text-sm ${theme.colors.text.secondary}`}>
                    {post.user.name} tarafından paylaşılan gönderi
                  </p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleClose}
                className={`p-2 rounded-full ${theme.colors.background.hover} ${theme.colors.text.muted}`}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="space-y-4">
                <label className={`block text-sm font-medium ${theme.colors.text.primary}`}>
                  Gönderi İçeriği
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Düşüncelerinizi paylaşın..."
                  rows={8}
                  maxLength={1000}
                  className={`
                    w-full p-4 rounded-lg border border-purple-500/20
                    ${theme.colors.background.card} ${theme.colors.text.primary}
                    focus:outline-none focus:ring-2 focus:ring-purple-500/50
                    placeholder:${theme.colors.text.muted}
                    resize-none text-base leading-relaxed
                  `}
                />
                <div className="flex items-center justify-between">
                  <p className={`text-xs ${theme.colors.text.muted}`}>
                    Maksimum 1000 karakter
                  </p>
                  <p className={`text-xs ${content.length > 900 ? 'text-red-500' : theme.colors.text.muted}`}>
                    {content.length}/1000
                  </p>
                </div>
              </div>

              {/* Preview */}
              {content.trim() && (
                <div className="mt-6 pt-6 border-t border-purple-500/20">
                  <h3 className={`text-sm font-medium ${theme.colors.text.primary} mb-3`}>
                    Önizleme
                  </h3>
                  <div className={`
                    p-4 rounded-lg ${theme.colors.background.hover}
                    border border-purple-500/10
                  `}>
                    <p className={`${theme.colors.text.primary} leading-relaxed whitespace-pre-wrap`}>
                      {content.trim()}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end space-x-3 p-6 border-t border-purple-500/20">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleClose}
                disabled={isSubmitting}
                className={`
                  px-6 py-2 rounded-lg font-medium transition-colors
                  ${theme.colors.background.hover} ${theme.colors.text.muted}
                  hover:${theme.colors.background.card}
                  ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                İptal
              </motion.button>
              <motion.button
                whileHover={{ scale: content.trim() && !isSubmitting ? 1.05 : 1 }}
                whileTap={{ scale: content.trim() && !isSubmitting ? 0.95 : 1 }}
                onClick={handleSubmit}
                disabled={!content.trim() || isSubmitting || content.trim() === post.content.trim()}
                className={`
                  flex items-center space-x-2 px-6 py-2 rounded-lg font-medium transition-colors
                  ${content.trim() && !isSubmitting && content.trim() !== post.content.trim()
                    ? 'bg-purple-500 text-white hover:bg-purple-600'
                    : `${theme.colors.background.hover} ${theme.colors.text.muted} cursor-not-allowed opacity-50`
                  }
                `}
              >
                <Save className="w-4 h-4" />
                <span>{isSubmitting ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}</span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
