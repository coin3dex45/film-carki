'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Film, X, Tv, Book, ImageIcon } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { useSession } from 'next-auth/react';
import { useToast } from '@/shared/components/ui/Toast';
import { MediaSearchModal } from '@/features/profile/components/MediaSearchModal';

interface CreatePostFormProps {
  onPostCreated?: () => void;
  onClose?: () => void;
  inline?: boolean; // Modal yerine inline görünüm için
}

export const CreatePostForm: React.FC<CreatePostFormProps> = ({
  onPostCreated,
  onClose,
  inline = false // Varsayılan olarak modal
}) => {
  const { theme } = useTheme();
  const { data: session } = useSession();
  const { success, error: showError } = useToast();
  
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<{
    title: string;
    type: 'movie' | 'tv' | 'book';
    imageUrl?: string;
    rating?: number;
    tmdbId?: number;
    year?: number;
    overview?: string;
    genres?: string[];
    cast?: string[];
    director?: string;
    creator?: string;
    seasons?: number;
    episodes?: number;
    runtime?: number;
    language?: string;
    country?: string;
    authors?: string[];
    publisher?: string;
    pageCount?: number;
    isbn?: string;
    categories?: string[];
  } | null>(null);
  const [showMediaSearch, setShowMediaSearch] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim() && !selectedMedia) {
      showError('Lütfen bir mesaj yazın veya medya seçin');
      return;
    }

    if (!session?.user?.id) {
      showError('Giriş yapmanız gerekiyor');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: content.trim() || undefined,
          mediaTitle: selectedMedia?.title,
          mediaType: selectedMedia?.type,
          mediaImageUrl: selectedMedia?.imageUrl,
          mediaRating: selectedMedia?.rating,
          // Detaylı medya bilgileri
          mediaYear: selectedMedia?.year,
          mediaOverview: selectedMedia?.overview,
          mediaGenres: selectedMedia?.genres,
          mediaCast: selectedMedia?.cast,
          mediaDirector: selectedMedia?.director,
          mediaCreator: selectedMedia?.creator,
          mediaSeasons: selectedMedia?.seasons,
          mediaEpisodes: selectedMedia?.episodes,
          mediaRuntime: selectedMedia?.runtime,
          mediaLanguage: selectedMedia?.language,
          mediaCountry: selectedMedia?.country,
          mediaAuthors: selectedMedia?.authors,
          mediaPublisher: selectedMedia?.publisher,
          mediaPageCount: selectedMedia?.pageCount,
          mediaIsbn: selectedMedia?.isbn,
          mediaCategories: selectedMedia?.categories,
        }),
      });

      if (response.ok) {
        success('Paylaşım oluşturuldu!');
        setContent('');
        setSelectedMedia(null);
        onPostCreated?.();
        onClose?.();
      } else {
        const data = await response.json();
        showError(data.error || 'Paylaşım oluşturulamadı');
      }
    } catch (error) {
      console.error('Post oluşturma hatası:', error);
      showError('Paylaşım oluşturulamadı');
    } finally {
      setIsLoading(false);
    }
  };

  const removeSelectedMedia = () => {
    setSelectedMedia(null);
  };

  const getMediaIcon = () => {
    if (!selectedMedia) return null;
    switch (selectedMedia.type) {
      case 'movie': return <Film className="w-4 h-4" />;
      case 'tv': return <Tv className="w-4 h-4" />;
      case 'book': return <Book className="w-4 h-4" />;
    }
  };

  const getMediaTypeLabel = () => {
    if (!selectedMedia) return '';
    switch (selectedMedia.type) {
      case 'movie': return 'Film';
      case 'tv': return 'Dizi';
      case 'book': return 'Kitap';
    }
  };

  // Form içeriği (hem modal hem inline için kullanılacak)
  const formContent = (
    <>
      {/* User Info */}
      <div className="flex items-center space-x-4">
        {session?.user?.avatar ? (
          <img
            src={session.user.avatar}
            alt={session.user.name || 'User'}
            className="w-12 h-12 rounded-full object-cover border-2 border-purple-500/20"
          />
        ) : (
          <div className={`
            w-12 h-12 rounded-full flex items-center justify-center
            bg-gradient-to-br from-purple-500 to-violet-600
          `}>
            <span className="text-white font-medium text-lg">
              {session?.user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
        )}
        <div>
          <p className={`font-semibold ${theme.colors.text.primary}`}>
            {session?.user?.name}
          </p>
        </div>
      </div>

      {/* Content Input */}
      <div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Ne düşünüyorsun? Arkadaşlarınla paylaş!"
          rows={4}
          className={`
            w-full p-4 rounded-xl border resize-none transition-all duration-200
            ${theme.colors.background.hover} border-purple-500/20
            ${theme.colors.text.primary} placeholder:${theme.colors.text.muted}
            focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent
          `}
        />
      </div>

      {/* Selected Media */}
      {selectedMedia && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`
            ${theme.colors.background.hover} rounded-xl p-5 
            border border-purple-500/30 space-y-4 shadow-sm
          `}
        >
          <div className="flex items-start justify-between">
            <div className="flex space-x-4 flex-1">
              {selectedMedia.imageUrl && (
                <img
                  src={selectedMedia.imageUrl}
                  alt={selectedMedia.title}
                  className="w-20 h-28 object-cover rounded-lg shadow-md flex-shrink-0"
                />
              )}
              <div className="flex-1 space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded bg-gradient-to-r from-purple-500 to-violet-600">
                    {getMediaIcon()}
                  </div>
                  <span className={`text-sm font-medium ${theme.colors.text.primary}`}>
                    {getMediaTypeLabel()}
                  </span>
                  {selectedMedia.year && (
                    <span className={`text-sm ${theme.colors.text.secondary}`}>
                      • {selectedMedia.year}
                    </span>
                  )}
                </div>
                
                <h4 className={`font-semibold ${theme.colors.text.primary}`}>
                  {selectedMedia.title}
                </h4>
                
                {/* Rating */}
                {selectedMedia.rating && (
                  <div className="flex items-center space-x-1">
                    <span className="text-yellow-500">⭐</span>
                    <span className={`text-sm ${theme.colors.text.secondary}`}>
                      {selectedMedia.rating}/5
                    </span>
                  </div>
                )}
                
                {/* Ek bilgiler */}
                <div className={`text-sm ${theme.colors.text.secondary} space-y-1`}>
                  {/* Film Detayları */}
                  {selectedMedia.type === 'movie' && (
                    <>
                      {selectedMedia.director && (
                        <p><strong>🎬 Yönetmen:</strong> {selectedMedia.director}</p>
                      )}
                      {selectedMedia.runtime && (
                        <p><strong>⏱️ Süre:</strong> {selectedMedia.runtime} dakika</p>
                      )}
                    </>
                  )}
                  
                  {/* Dizi Detayları */}
                  {selectedMedia.type === 'tv' && (
                    <>
                      {selectedMedia.creator && (
                        <p><strong>👨‍💼 Yaratıcı:</strong> {selectedMedia.creator}</p>
                      )}
                      {selectedMedia.seasons && (
                        <p><strong>📺 Sezon:</strong> {selectedMedia.seasons} sezon</p>
                      )}
                      {selectedMedia.episodes && (
                        <p><strong>🎞️ Bölüm:</strong> {selectedMedia.episodes} bölüm</p>
                      )}
                    </>
                  )}
                  
                  {/* Kitap Detayları */}
                  {selectedMedia.type === 'book' && (
                    <>
                      {selectedMedia.authors && selectedMedia.authors.length > 0 && (
                        <p><strong>✍️ Yazar:</strong> {selectedMedia.authors.join(', ')}</p>
                      )}
                      {selectedMedia.publisher && (
                        <p><strong>📚 Yayınevi:</strong> {selectedMedia.publisher}</p>
                      )}
                      {selectedMedia.pageCount && (
                        <p><strong>📄 Sayfa:</strong> {selectedMedia.pageCount} sayfa</p>
                      )}
                    </>
                  )}
                  
                  {/* Ortak Detaylar */}
                  {selectedMedia.genres && selectedMedia.genres.length > 0 && (
                    <p><strong>🏷️ Tür:</strong> {selectedMedia.genres.slice(0, 3).join(', ')}</p>
                  )}
                  {selectedMedia.cast && selectedMedia.cast.length > 0 && (
                    <p><strong>🎭 Oyuncular:</strong> {selectedMedia.cast.slice(0, 3).join(', ')}</p>
                  )}
                  {selectedMedia.language && (
                    <p><strong>🌍 Dil:</strong> {selectedMedia.language}</p>
                  )}
                  {selectedMedia.overview && (
                    <div className="mt-2">
                      <p><strong>📝 Açıklama:</strong></p>
                      <p className="mt-1 text-xs leading-relaxed max-h-20 overflow-y-auto">
                        {selectedMedia.overview.length > 200 
                          ? `${selectedMedia.overview.substring(0, 200)}...` 
                          : selectedMedia.overview
                        }
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={removeSelectedMedia}
              type="button"
              className={`
                p-2 rounded-full transition-colors ml-2
                ${theme.colors.background.hover} hover:bg-red-100 dark:hover:bg-red-900/20
                ${theme.colors.text.muted} hover:text-red-500
              `}
            >
              <X className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Action Buttons */}
      <div className={`flex items-center justify-between pt-4 border-t ${theme.colors.background.hover}`}>
        <div className="flex items-center space-x-2">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowMediaSearch(true)}
            className={`
              p-3 rounded-full transition-colors ${theme.colors.background.hover}
              ${theme.colors.text.muted} hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20
            `}
            title="Film/Dizi/Kitap Ekle"
          >
            <Film className="w-5 h-5" />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`
              p-3 rounded-full transition-colors ${theme.colors.background.hover}
              ${theme.colors.text.muted} hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20
            `}
            title="Fotoğraf Ekle"
          >
            <ImageIcon className="w-5 h-5" />
          </motion.button>
        </div>
        
        <motion.button
          type="submit"
          whileHover={{ scale: (!content.trim() && !selectedMedia) || isLoading ? 1 : 1.05 }}
          whileTap={{ scale: (!content.trim() && !selectedMedia) || isLoading ? 1 : 0.95 }}
          disabled={isLoading || (!content.trim() && !selectedMedia)}
          className={`
            px-8 py-3 rounded-full font-semibold transition-all flex items-center space-x-2 shadow-lg
            ${(!content.trim() && !selectedMedia) || isLoading
              ? `${theme.colors.background.hover} ${theme.colors.text.muted} cursor-not-allowed opacity-50`
              : 'bg-gradient-to-r from-purple-500 to-violet-600 text-white hover:from-purple-600 hover:to-violet-700 hover:shadow-xl'
            }
          `}
        >
          <Send className="w-5 h-5" />
          <span>{isLoading ? 'Paylaşılıyor...' : 'Paylaş'}</span>
        </motion.button>
      </div>
    </>
  );

  // Inline mode için
  if (inline) {
    return (
      <>
        <form onSubmit={handleSubmit} className="space-y-6">
          {formContent}
        </form>

        {/* Media Search Modal */}
        {showMediaSearch && (
          <MediaSearchModal
            isOpen={showMediaSearch}
            onClose={() => setShowMediaSearch(false)}
            onMediaSelect={(media) => {
              setSelectedMedia(media);
              setShowMediaSearch(false);
            }}
            onAddSuccess={() => {
              setShowMediaSearch(false);
            }}
          />
        )}
      </>
    );
  }

  // Modal mode için
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        ${theme.colors.background.card} rounded-xl p-6 
        ${theme.colors.background.hover} transition-all duration-300 shadow-lg
      `}
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className={`text-xl font-bold ${theme.colors.text.primary}`}>
          Yeni Paylaşım
        </h3>
        {onClose && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            className={`
              p-2 rounded-full transition-colors
              ${theme.colors.background.hover} hover:${theme.colors.background.card}
              ${theme.colors.text.muted}
            `}
          >
            <X className="w-5 h-5" />
          </motion.button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {formContent}
      </form>

      {/* Media Search Modal */}
      {showMediaSearch && (
        <MediaSearchModal
          isOpen={showMediaSearch}
          onClose={() => setShowMediaSearch(false)}
          onMediaSelect={(media) => {
            setSelectedMedia(media);
            setShowMediaSearch(false);
          }}
          onAddSuccess={() => {
            setShowMediaSearch(false);
          }}
        />
      )}
    </motion.div>
  );
};
