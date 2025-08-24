'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Flag, AlertTriangle } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { useToast } from '@/shared/components/ui/Toast';

interface PostReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  postAuthor: string;
}

const reportReasons = [
  { id: 'spam', label: 'Spam veya İstenmeyen İçerik', description: 'Tekrarlanan, alakasız veya ticari içerikler' },
  { id: 'harassment', label: 'Taciz veya Zorbalık', description: 'Başkalarını taciz eden veya zarar veren içerikler' },
  { id: 'inappropriate', label: 'Uygunsuz İçerik', description: 'Cinsel, şiddet içeren veya uygunsuz materyal' },
  { id: 'false_info', label: 'Yanlış Bilgi', description: 'Kasıtlı olarak yanlış veya yanıltıcı bilgiler' },
  { id: 'copyright', label: 'Telif Hakkı İhlali', description: 'İzinsiz kullanılan telif hakkı korumalı içerik' },
  { id: 'other', label: 'Diğer', description: 'Yukarıdaki kategorilere girmeyen sorunlar' },
];

export const PostReportModal: React.FC<PostReportModalProps> = ({
  isOpen,
  onClose,
  postId,
  postAuthor,
}) => {
  const { theme } = useTheme();
  const toast = useToast();
  const [selectedReason, setSelectedReason] = useState('');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedReason) {
      toast.error('Lütfen bir rapor nedeni seçin');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/posts/${postId}/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reason: selectedReason,
          details: details.trim() || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Raporlama başarısız');
      }

      toast.success('Rapor başarıyla gönderildi');
      onClose();
      
      // Form reset
      setSelectedReason('');
      setDetails('');
    } catch (error) {
      console.error('Raporlama hatası:', error);
      toast.error('Rapor gönderilirken bir hata oluştu');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setSelectedReason('');
    setDetails('');
    onClose();
  };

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
              relative w-full max-w-md max-h-[90vh] overflow-hidden
              ${theme.colors.background.card} 
              border border-red-500/20 
              rounded-2xl shadow-2xl backdrop-blur-xl
            `}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-red-500/20">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-500/10 rounded-full">
                  <Flag className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h2 className={`text-lg font-bold ${theme.colors.text.primary}`}>
                    Gönderiyi Rapor Et
                  </h2>
                  <p className={`text-sm ${theme.colors.text.secondary}`}>
                    {postAuthor} kullanıcısının gönderisi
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
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {/* Warning */}
              <div className={`
                flex items-start space-x-3 p-4 rounded-lg mb-6
                bg-yellow-500/10 border border-yellow-500/20
              `}>
                <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className={`text-sm font-medium ${theme.colors.text.primary}`}>
                    Rapor Politikası
                  </p>
                  <p className={`text-xs ${theme.colors.text.secondary} mt-1`}>
                    Sadece topluluk kurallarını ihlal eden içerikleri raporlayın. 
                    Yanlış raporlar hesabınızı olumsuz etkileyebilir.
                  </p>
                </div>
              </div>

              {/* Reason Selection */}
              <div className="space-y-3 mb-6">
                <label className={`text-sm font-medium ${theme.colors.text.primary}`}>
                  Rapor Nedeni *
                </label>
                <div className="space-y-2">
                  {reportReasons.map((reason) => (
                    <motion.label
                      key={reason.id}
                      whileHover={{ scale: 1.01 }}
                      className={`
                        flex items-start space-x-3 p-3 rounded-lg cursor-pointer transition-all
                        border-2 ${selectedReason === reason.id 
                          ? 'border-red-500 bg-red-500/10' 
                          : `border-transparent ${theme.colors.background.hover}`
                        }
                      `}
                    >
                      <input
                        type="radio"
                        name="reason"
                        value={reason.id}
                        checked={selectedReason === reason.id}
                        onChange={(e) => setSelectedReason(e.target.value)}
                        className="mt-1 w-4 h-4 text-red-500 focus:ring-red-500"
                      />
                      <div className="flex-1">
                        <p className={`font-medium text-sm ${theme.colors.text.primary}`}>
                          {reason.label}
                        </p>
                        <p className={`text-xs ${theme.colors.text.secondary} mt-1`}>
                          {reason.description}
                        </p>
                      </div>
                    </motion.label>
                  ))}
                </div>
              </div>

              {/* Additional Details */}
              <div className="space-y-3">
                <label className={`text-sm font-medium ${theme.colors.text.primary}`}>
                  Ek Açıklama (İsteğe bağlı)
                </label>
                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Rapor nedeniniz hakkında daha fazla bilgi verebilirsiniz..."
                  maxLength={500}
                  className={`
                    w-full px-4 py-3 rounded-lg border resize-none
                    ${theme.colors.background.card}
                    ${theme.colors.text.primary}
                    border-gray-500/20
                    focus:outline-none focus:ring-2 focus:ring-red-500/50
                    placeholder:${theme.colors.text.muted}
                  `}
                  rows={4}
                />
                <p className={`text-xs ${theme.colors.text.muted} text-right`}>
                  {details.length}/500
                </p>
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
                İptal
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={!selectedReason || isSubmitting}
                className={`
                  flex-1 px-4 py-3 rounded-lg font-medium transition-colors
                  ${selectedReason && !isSubmitting
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-gray-500/20 text-gray-500 cursor-not-allowed'
                  }
                `}
              >
                {isSubmitting ? 'Gönderiliyor...' : 'Rapor Et'}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
