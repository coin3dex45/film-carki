'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, User, CheckCircle, AlertCircle } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { useSession } from 'next-auth/react';
import type { SpinResult } from '@/core/types/movie';

interface Friend {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

interface SendToFriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  movie: SpinResult | null;
}

export const SendToFriendsModal: React.FC<SendToFriendsModalProps> = ({ 
  isOpen, 
  onClose, 
  movie 
}) => {
  const { theme } = useTheme();
  const { data: session } = useSession();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Arkadaşları yükle
  useEffect(() => {
    if (isOpen && session) {
      loadFriends();
    }
  }, [isOpen, session]);

  // Modal açıldığında varsayılan mesajı ayarla
  useEffect(() => {
    if (movie && isOpen) {
      setMessage(`Sana ${movie.title} ${movie.type === 'movie' ? 'filmini' : 'dizisini'} öneriyorum! 🎬 Film Çarkı'ndan çıktı ve gerçekten güzel görünüyor!`);
    }
  }, [movie, isOpen]);

  const loadFriends = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/friends?type=friends');
      if (response.ok) {
        const data = await response.json();
        // API'den gelen veri formatını kontrol et
        console.log('Friends API Response:', data);
        setFriends(data.friends || []);
      } else {
        console.error('Friends API error:', response.status);
        setFriends([]);
      }
    } catch (error) {
      console.error('Arkadaşlar yüklenemedi:', error);
      setFriends([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFriendToggle = (friendId: string) => {
    setSelectedFriends(prev => 
      prev.includes(friendId)
        ? prev.filter(id => id !== friendId)
        : [...prev, friendId]
    );
  };

  const handleSend = async () => {
    if (selectedFriends.length === 0) {
      setError('En az bir arkadaş seçmelisiniz');
      return;
    }

    if (!movie) {
      setError('Film verisi eksik');
      return;
    }

    setSending(true);
    setError('');

    try {
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          friendIds: selectedFriends,
          movieData: movie,
          message: message.trim() || undefined
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setSuccess(true);
        
        // Başarı animasyonu göster
        setTimeout(() => {
          onClose();
          setSuccess(false);
          setSelectedFriends([]);
          setMessage('');
        }, 2000);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Öneri gönderilemedi');
      }
    } catch (error) {
      console.error('Öneri gönderme hatası:', error);
      setError('Beklenmeyen bir hata oluştu');
    } finally {
      setSending(false);
    }
  };

  const handleClose = () => {
    if (!sending) {
      onClose();
      setSelectedFriends([]);
      setMessage('');
      setError('');
      setSuccess(false);
    }
  };

  if (!isOpen || !movie) return null;

  const getImageUrl = (path: string | null) => {
    if (!path) return '/placeholder-movie.jpg';
    return `https://image.tmdb.org/t/p/w200${path}`;
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[10000] flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          className="w-full max-w-md max-h-[90vh] overflow-y-auto relative"
          onClick={(e) => e.stopPropagation()}
        >
          <div className={`${theme.colors.background.card} rounded-2xl shadow-2xl border ${theme.colors.border.main}`}>
            {/* Header */}
            <div className="p-6 border-b border-gray-700/50">
              <div className="flex items-center justify-between">
                <h2 className={`text-xl font-bold ${theme.colors.text.primary}`}>
                  👥 Arkadaşlara Öner
                </h2>
                <button
                  onClick={handleClose}
                  disabled={sending}
                  className="p-2 rounded-full hover:bg-gray-500/20 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Film Özeti */}
            <div className="p-6 border-b border-gray-700/50">
              <div className="flex gap-4">
                <img
                  src={getImageUrl(movie.poster_path)}
                  alt={movie.title}
                  className="w-16 h-24 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h3 className={`font-semibold ${theme.colors.text.primary} mb-1`}>
                    {movie.title}
                  </h3>
                  <p className={`text-sm ${theme.colors.text.secondary} mb-2`}>
                    {movie.type === 'movie' ? '🎬 Film' : '📺 Dizi'} • ⭐{movie.vote_average?.toFixed(1)}
                  </p>
                  {movie.overview && (
                    <p className={`text-xs ${theme.colors.text.secondary} line-clamp-3`}>
                      {movie.overview}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Başarı Mesajı */}
            {success && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 border-b border-gray-700/50"
              >
                <div className="flex items-center gap-3 p-4 bg-green-600/20 border border-green-500/50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <span className="text-green-400 font-medium">
                    Öneri başarıyla gönderildi! 🎉
                  </span>
                </div>
              </motion.div>
            )}

            {/* Hata Mesajı */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 border-b border-gray-700/50"
              >
                <div className="flex items-center gap-3 p-4 bg-red-600/20 border border-red-500/50 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                  <span className="text-red-400">{error}</span>
                </div>
              </motion.div>
            )}

            {/* Arkadaş Listesi */}
            <div className="p-6">
              <h4 className={`text-sm font-semibold ${theme.colors.text.primary} mb-4`}>
                Arkadaşlarınızı Seçin
              </h4>
              
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                  <p className={theme.colors.text.secondary}>Arkadaşlar yükleniyor...</p>
                </div>
              ) : (!Array.isArray(friends) || friends.length === 0) ? (
                <div className="text-center py-8">
                  <User className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className={theme.colors.text.secondary}>Henüz arkadaşınız yok</p>
                  <p className={`text-xs ${theme.colors.text.secondary} mt-1`}>
                    Sosyal sayfasından arkadaş ekleyebilirsiniz
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {Array.isArray(friends) && friends.map((friend) => (
                    <motion.div
                      key={friend.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        selectedFriends.includes(friend.id)
                          ? 'bg-purple-600/20 border-purple-500/50'
                          : `${theme.colors.background.hover} border-gray-700/50 hover:border-purple-500/30`
                      }`}
                      onClick={() => handleFriendToggle(friend.id)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-purple-600/30 flex items-center justify-center">
                          {friend.avatar ? (
                            <img
                              src={friend.avatar}
                              alt={friend.name}
                              className="w-full h-full object-cover rounded-full"
                            />
                          ) : (
                            <User className="w-5 h-5 text-purple-300" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className={`font-medium ${theme.colors.text.primary}`}>
                            {friend.name}
                          </p>
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            {friend.email}
                          </p>
                        </div>
                        {selectedFriends.includes(friend.id) && (
                          <CheckCircle className="w-5 h-5 text-purple-400" />
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Mesaj */}
            <div className="p-6 border-t border-gray-700/50">
              <label className={`block text-sm font-semibold ${theme.colors.text.primary} mb-2`}>
                Mesaj (İsteğe bağlı)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Arkadaşlarınıza bir mesaj yazın..."
                className={`w-full p-3 rounded-lg ${theme.colors.background.hover} border ${theme.colors.border.main} ${theme.colors.text.primary} placeholder-gray-400 resize-none`}
                rows={3}
                maxLength={500}
                disabled={sending}
              />
              <p className={`text-xs ${theme.colors.text.secondary} mt-1`}>
                {message.length}/500 karakter
              </p>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-700/50">
              <div className="flex gap-3">
                <button
                  onClick={handleClose}
                  disabled={sending}
                  className={`flex-1 px-4 py-2 ${theme.colors.background.hover} border ${theme.colors.border.main} rounded-lg ${theme.colors.text.primary} hover:bg-gray-500/10 transition-all disabled:opacity-50`}
                >
                  İptal
                </button>
                <button
                  onClick={handleSend}
                  disabled={sending || selectedFriends.length === 0}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {sending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Gönderiliyor...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      {selectedFriends.length > 0 ? `${selectedFriends.length} Kişiye Gönder` : 'Gönder'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
