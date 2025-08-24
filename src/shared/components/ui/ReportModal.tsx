'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Flag, AlertTriangle } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { useToast } from '@/shared/components/ui/Toast';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  postAuthor: string;
}

const reportReasons = [
  { id: 'spam', label: 'Spam veya Yanıltıcı İçerik', description: 'Gereksiz tekrar, sahte bilgi veya yanıltıcı içerik' },
  { id: 'harassment', label: 'Taciz veya Zorbalık', description: 'Başka kullanıcılara karşı saldırgan davranış' },
  { id: 'inappropriate', label: 'Uygunsuz İçerik', description: 'Cinsel, şiddet içerikli veya toplum kurallarına aykırı paylaşım' },
  { id: 'false_info', label: 'Yanlış Bilgi', description: 'Kasıtlı olarak yanlış veya doğrulanmamış bilgi paylaşımı' },
  { id: 'copyright', label: 'Telif Hakkı İhlali', description: 'İzinsiz kullanılan görsel, metin veya diğer materyaller' },
  { id: 'other', label: 'Diğer', description: 'Yukarıdaki kategorilere girmeyen diğer sorunlar' },
];

export const ReportModal: React.FC<ReportModalProps> = ({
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
      toast.warning('Lütfen bir rapor nedeni seçin');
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
        throw new Error(errorData.error || 'Rapor gönderilemedi');
      }

      toast.success('Rapor başarıyla gönderildi');
      onClose();
      setSelectedReason('');
      setDetails('');
    } catch (error) {
      console.error('Rapor gönderme hatası:', error);
      toast.error(error instanceof Error ? error.message : 'Rapor gönderilirken bir hata oluştu');
    } finally {
      setIsSubmitting(false);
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
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className={`
              w-full max-w-lg ${theme.colors.background.card} 
              border border-purple-500/20 rounded-2xl shadow-2xl
              backdrop-blur-xl max-h-[90vh] overflow-hidden
            `}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-purple-500/20">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-500/20 rounded-full">
                  <Flag className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h2 className={`text-xl font-bold ${theme.colors.text.primary}`}>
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
                onClick={onClose}
                className={`p-2 rounded-full ${theme.colors.background.hover} ${theme.colors.text.muted}`}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-96">
              {/* Warning */}
              <div className={`p-4 rounded-lg ${theme.colors.background.hover} border-l-4 border-yellow-500 mb-6`}>
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5" />
                  <div>
                    <p className={`text-sm font-medium ${theme.colors.text.primary}`}>
                      Dikkat
                    </p>
                    <p className={`text-xs ${theme.colors.text.secondary} mt-1`}>
                      Yanlış raporlar hesabınızın kısıtlanmasına neden olabilir. 
                      Sadece gerçekten sorunlu içerikleri rapor edin.
                    </p>
                  </div>
                </div>
              </div>

              {/* Reason Selection */}
              <div className="space-y-3 mb-6">
                <h3 className={`text-lg font-semibold ${theme.colors.text.primary}`}>
                  Rapor Nedeni
                </h3>
                <div className="space-y-2">
                  {reportReasons.map((reason) => (
                    <motion.label
                      key={reason.id}
                      whileHover={{ scale: 1.01 }}
                      className={`
                        block p-4 rounded-lg border-2 cursor-pointer transition-all
                        ${selectedReason === reason.id 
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
                        className="sr-only"
                      />
                      <div>
                        <p className={`font-medium ${theme.colors.text.primary}`}>
                          {reason.label}
                        </p>
                        <p className={`text-sm ${theme.colors.text.secondary} mt-1`}>
                          {reason.description}
                        </p>
                      </div>
                    </motion.label>
                  ))}
                </div>
              </div>

              {/* Additional Details */}
              <div className="space-y-3">
                <h3 className={`text-lg font-semibold ${theme.colors.text.primary}`}>
                  Ek Açıklama (İsteğe Bağlı)
                </h3>
                <textarea
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Rapor nedeniniz hakkında daha fazla bilgi verebilirsiniz..."
                  rows={4}
                  maxLength={500}
                  className={`
                    w-full p-3 rounded-lg border border-purple-500/20
                    ${theme.colors.background.card} ${theme.colors.text.primary}
                    focus:outline-none focus:ring-2 focus:ring-red-500/50
                    placeholder:${theme.colors.text.muted}
                    resize-none
                  `}
                />
                <p className={`text-xs ${theme.colors.text.muted} text-right`}>
                  {details.length}/500
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end space-x-3 p-6 border-t border-purple-500/20">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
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
                whileHover={{ scale: selectedReason && !isSubmitting ? 1.05 : 1 }}
                whileTap={{ scale: selectedReason && !isSubmitting ? 0.95 : 1 }}
                onClick={handleSubmit}
                disabled={!selectedReason || isSubmitting}
                className={`
                  px-6 py-2 rounded-lg font-medium transition-colors
                  ${selectedReason && !isSubmitting
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : `${theme.colors.background.hover} ${theme.colors.text.muted} cursor-not-allowed opacity-50`
                  }
                `}
              >
                {isSubmitting ? 'Gönderiliyor...' : 'Rapor Et'}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
