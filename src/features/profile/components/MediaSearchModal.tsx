'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Search, Plus, X, Star, Book, Film, Tv } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { useToast } from '@/shared/components/ui/Toast';
import { MediaLibraryService } from '@/services/mediaLibraryService';

interface SearchResult {
  id: string;
  title: string;
  overview?: string;
  posterPath?: string;
  releaseDate?: string;
  rating?: number;
  type: 'movie' | 'tv' | 'book';
  authors?: string[];
  publisher?: string;
  // Film/Dizi için ek bilgiler
  genres?: string[];
  cast?: string[];
  director?: string;
  creator?: string;
  seasons?: number;
  episodes?: number;
  runtime?: number;
  language?: string;
  country?: string;
  // Kitap için ek bilgiler
  pageCount?: number;
  isbn?: string;
  categories?: string[];
}

interface MediaSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSuccess?: () => void;
  onMediaSelect?: (media: {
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
  }) => void;
}

export const MediaSearchModal: React.FC<MediaSearchModalProps> = ({
  isOpen,
  onClose,
  onAddSuccess,
  onMediaSelect
}) => {
  const { theme } = useTheme();
  const { success, error: showError } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'movie' | 'tv' | 'book'>('movie');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isAdding, setIsAdding] = useState<string | null>(null);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (query: string, type: 'movie' | 'tv' | 'book') => {
      if (!query.trim()) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      try {
        let results: any[] = [];
        
        if (type === 'book') {
          const response = await fetch(`/api/search/books?q=${encodeURIComponent(query)}`);
          if (response.ok) {
            const data = await response.json();
            results = data.results || [];
          }
        } else {
          const response = await fetch(`/api/search/tmdb?q=${encodeURIComponent(query)}&type=${type}`);
          if (response.ok) {
            const data = await response.json();
            results = data.results || [];
          }
        }

        setSearchResults(results);
      } catch (error) {
        console.error('Arama hatası:', error);
      } finally {
        setIsSearching(false);
      }
    }, 500),
    []
  );

  // Real-time search effect
  useEffect(() => {
    debouncedSearch(searchQuery, searchType);
  }, [searchQuery, searchType, debouncedSearch]);

  // Clear search when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setSearchResults([]);
    }
  }, [isOpen]);

  // Debounce function
  function debounce<T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): (...args: Parameters<T>) => void {
    let timeout: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  }

  const handleSearch = async () => {
    // Bu fonksiyon artık manuel arama için kullanılıyor
    debouncedSearch(searchQuery, searchType);
  };

  const handleAddToLibrary = async (item: SearchResult, status: string) => {
    setIsAdding(item.id);
    try {
      const requestData: any = {
        title: item.title,
        type: item.type,
        overview: item.overview,
        posterPath: item.posterPath,
        releaseDate: item.releaseDate,
        voteAverage: item.rating,
        status: status,
        authors: item.authors?.join(', '),
        publisher: item.publisher
      };

      if (searchType !== 'book' && item.id) {
        requestData.tmdbId = parseInt(item.id);
      }
      
      if (searchType === 'book') {
        requestData.googleBooksId = item.id;
      }

      await MediaLibraryService.addToLibrary(requestData);
      
      // Başarı mesajı
      success(
        'Kütüphaneye Eklendi!', 
        `"${item.title}" başarıyla kütüphanenize eklendi.`
      );
      
      onAddSuccess?.();
      onClose();
    } catch (error) {
      console.error('Ekleme hatası:', error);
      
      // Hata mesajı
      showError(
        'Ekleme Hatası!', 
        'Medya kütüphaneye eklenirken bir hata oluştu. Lütfen tekrar deneyin.'
      );
    } finally {
      setIsAdding(null);
    }
  };

  const handleSelectForPost = (item: SearchResult) => {
    if (onMediaSelect) {
      const year = item.releaseDate ? new Date(item.releaseDate).getFullYear() : undefined;
      const imageUrl = item.posterPath 
        ? (item.type === 'book' ? getBookThumbnail(item) : `https://image.tmdb.org/t/p/w500${item.posterPath}`)
        : undefined;

      onMediaSelect({
        title: item.title,
        type: item.type,
        imageUrl: imageUrl || undefined,
        rating: item.rating,
        tmdbId: item.id ? parseInt(item.id) : undefined,
        year,
        overview: item.overview,
        genres: item.genres,
        cast: item.cast,
        director: item.director,
        creator: item.creator,
        seasons: item.seasons,
        episodes: item.episodes,
        runtime: item.runtime,
        language: item.language,
        country: item.country,
        authors: item.authors,
        publisher: item.publisher,
        pageCount: item.pageCount,
        isbn: item.isbn,
        categories: item.categories
      });
      onClose();
    }
  };

  // Kitap görseli için URL düzeltme fonksiyonu
  const getBookThumbnail = (item: SearchResult) => {
    if (!item.posterPath) return null;
    
    // Google Books API'den gelen küçük thumbnail'i büyük hale getir
    let imageUrl = item.posterPath;
    
    // Küçük thumbnail'leri büyük hale getir
    if (imageUrl.includes('zoom=1')) {
      imageUrl = imageUrl.replace('zoom=1', 'zoom=2');
    }
    if (imageUrl.includes('&edge=curl')) {
      imageUrl = imageUrl.replace('&edge=curl', '');
    }
    
    return imageUrl;
  };

  const getStatusOptions = (type: 'movie' | 'tv' | 'book') => {
    if (type === 'book') {
      return [
        { value: 'reading', label: 'Okuyorum' },
        { value: 'completed', label: 'Okudum' },
        { value: 'plan_to_read', label: 'Okumayı Planlıyorum' },
        { value: 'dropped', label: 'Bıraktım' }
      ];
    } else {
      return [
        { value: 'watching', label: 'İzliyorum' },
        { value: 'completed', label: 'İzledim' },
        { value: 'plan_to_watch', label: 'İzlemeyi Planlıyorum' },
        { value: 'dropped', label: 'Bıraktım' }
      ];
    }
  };

  if (!isOpen) return null;

  // Portal ile modal'ı body'ye mount et
  return createPortal(
    <div 
      className="modal-overlay"
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        bottom: 0,
        zIndex: 2147483647, // Maximum z-index value
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <motion.div
        className={`w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-xl ${theme.colors.background.card} transition-all duration-300 shadow-2xl border border-white/10`}
        initial={{ scale: 0.9, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 50 }}
        transition={{ type: "spring", damping: 25, stiffness: 500 }}
        style={{ 
          position: 'relative',
          zIndex: 2147483647,
          maxHeight: '90vh',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${theme.colors.background.hover}`}>
          <div>
            <h2 className={`text-xl font-semibold ${theme.colors.text.primary}`}>
              Medya Kütüphanesine Ekle
            </h2>
            <p className={`text-sm mt-1 ${theme.colors.text.secondary}`}>
              {searchType === 'movie' && '🎬 Film kategorisinde arama yapıyorsunuz'}
              {searchType === 'tv' && '📺 Dizi kategorisinde arama yapıyorsunuz'}
              {searchType === 'book' && '📚 Kitap kategorisinde arama yapıyorsunuz'}
            </p>
          </div>
          <motion.button
            onClick={onClose}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className={`p-2 rounded-lg ${theme.colors.background.hover} transition-all`}
          >
            <X size={20} className={theme.colors.text.primary} />
          </motion.button>
        </div>

        {/* Search Section */}
        <div className={`p-6 space-y-4 ${theme.colors.background.card}`}>
          {/* Type Selection */}
          <div className="flex space-x-2">
            {[
              { type: 'movie', label: 'Film', icon: Film, emoji: '🎬' },
              { type: 'tv', label: 'Dizi', icon: Tv, emoji: '📺' },
              { type: 'book', label: 'Kitap', icon: Book, emoji: '📚' }
            ].map(({ type, label, icon: Icon, emoji }) => (
              <motion.button
                key={type}
                onClick={() => {
                  setSearchType(type as any);
                  setSearchResults([]); // Sekme değiştiğinde sonuçları temizle
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`
                  flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-300
                  ${searchType === type 
                    ? 'bg-gradient-to-r from-purple-500 to-violet-600 text-white shadow-lg' 
                    : `${theme.colors.background.hover} ${theme.colors.text.secondary} hover:${theme.colors.text.primary}`
                  }
                `}
              >
                <span className="text-lg">{emoji}</span>
                <Icon size={18} />
                <span>{label}</span>
              </motion.button>
            ))}
          </div>

          {/* Search Input */}
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className={`text-sm font-medium ${theme.colors.text.primary}`}>
                Gerçek Zamanlı Arama
              </span>
              {isSearching && (
                <div className="flex space-x-1">
                  <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              )}
            </div>
            
            <div className="flex space-x-3">
              <div className="relative flex-1">
                <Search 
                  size={20} 
                  className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${theme.colors.text.secondary}`}
                />
                <input
                  type="text"
                  placeholder={`${searchType === 'book' ? 'Kitap adı, yazar' : searchType === 'movie' ? 'Film adı' : 'Dizi adı'} ara...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`
                    w-full pl-10 pr-4 py-3 rounded-lg border transition-all duration-200
                    ${theme.colors.background.hover} ${theme.colors.text.primary}
                    focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent
                  `}
                />
                {searchQuery && (
                  <motion.button
                    onClick={() => setSearchQuery('')}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full ${theme.colors.background.hover} transition-all`}
                  >
                    <X size={16} className={theme.colors.text.secondary} />
                  </motion.button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className={`px-6 pb-6 max-h-96 overflow-y-auto ${theme.colors.background.card}`}>
          {isSearching && searchQuery ? (
            <div className="text-center py-8 space-y-3">
              <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto"></div>
              <p className={theme.colors.text.secondary}>
                {searchType === 'movie' ? 'Filmler' : searchType === 'tv' ? 'Diziler' : 'Kitaplar'} aranıyor...
              </p>
            </div>
          ) : searchResults.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className={`font-semibold ${theme.colors.text.primary}`}>
                  {searchResults.length} sonuç bulundu
                </h3>
                <span className={`text-sm px-3 py-1 rounded-full bg-gradient-to-r from-purple-500 to-violet-600 text-white`}>
                  {searchType === 'movie' ? '🎬 Filmler' : searchType === 'tv' ? '📺 Diziler' : '📚 Kitaplar'}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {searchResults.map((item, index) => (
                  <motion.div
                    key={item.id}
                    className={`${theme.colors.background.hover} rounded-xl p-4 space-y-3 transition-all duration-300 shadow-lg hover:shadow-xl border border-white/5 backdrop-blur-sm relative overflow-hidden group`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02, y: -2 }}
                    transition={{ 
                      type: "spring", 
                      damping: 25, 
                      stiffness: 500,
                      delay: index * 0.05
                    }}
                    style={{ zIndex: 1000 + index }}
                  >
                    <div className="flex space-x-3">
                      {(searchType === 'book' ? getBookThumbnail(item) : item.posterPath) ? (
                        <div className="relative">
                          <img
                            src={searchType === 'book' 
                              ? getBookThumbnail(item) || '' 
                              : `https://image.tmdb.org/t/p/w154${item.posterPath}`
                            }
                            alt={item.title}
                            className="w-16 h-24 object-cover rounded shadow-md"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const placeholder = target.nextElementSibling as HTMLElement;
                              if (placeholder) placeholder.style.display = 'flex';
                            }}
                          />
                          <div 
                            className={`w-16 h-24 rounded flex items-center justify-center shadow-md ${theme.colors.background.card} ${theme.colors.text.secondary}`}
                            style={{ display: 'none' }}
                          >
                            {searchType === 'book' ? '📚' : searchType === 'movie' ? '🎬' : '📺'}
                          </div>
                        </div>
                      ) : (
                        <div 
                          className={`w-16 h-24 rounded flex items-center justify-center shadow-md ${theme.colors.background.card} ${theme.colors.text.secondary}`}
                        >
                          {searchType === 'book' ? '📚' : searchType === 'movie' ? '🎬' : '📺'}
                        </div>
                      )}
                      
                      <div className="flex-1 space-y-1">
                        <h4 className={`font-semibold text-sm ${theme.colors.text.primary}`}>
                          {item.title}
                        </h4>
                        
                        {/* Ortak bilgiler */}
                        {item.authors && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            👤 {item.authors.join(', ')}
                          </p>
                        )}
                        {item.director && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            🎬 Yönetmen: {item.director}
                          </p>
                        )}
                        {item.creator && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            👨‍💼 Yaratıcı: {item.creator}
                          </p>
                        )}
                        {item.releaseDate && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            📅 {item.releaseDate}
                          </p>
                        )}
                        
                        {/* Film/Dizi özel bilgileri */}
                        {item.runtime && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            ⏱️ {item.runtime} dakika
                          </p>
                        )}
                        {item.seasons && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            📺 {item.seasons} sezon {item.episodes && `• ${item.episodes} bölüm`}
                          </p>
                        )}
                        {item.genres && item.genres.length > 0 && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            🎭 {item.genres.slice(0, 3).join(', ')}
                          </p>
                        )}
                        {item.cast && item.cast.length > 0 && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            🎭 {item.cast.slice(0, 3).join(', ')}
                          </p>
                        )}
                        
                        {/* Kitap özel bilgileri */}
                        {item.publisher && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            📚 {item.publisher}
                          </p>
                        )}
                        {item.pageCount && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            📄 {item.pageCount} sayfa
                          </p>
                        )}
                        {item.categories && item.categories.length > 0 && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            📂 {item.categories.slice(0, 2).join(', ')}
                          </p>
                        )}
                        
                        {/* Dil ve ülke bilgisi */}
                        {item.language && (
                          <p className={`text-xs ${theme.colors.text.secondary}`}>
                            🌍 {item.language} {item.country && `• ${item.country}`}
                          </p>
                        )}
                        
                        {/* Rating */}
                        {item.rating && (
                          <div className="flex items-center space-x-1">
                            <Star size={12} fill="currentColor" className="text-yellow-500" />
                            <span className={`text-xs ${theme.colors.text.secondary}`}>
                              {item.rating.toFixed(1)}/10
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {item.overview && (
                      <p className={`text-xs line-clamp-2 ${theme.colors.text.secondary}`}>
                        {item.overview}
                      </p>
                    )}

                    {/* Action Buttons */}
                    <div className="space-y-3">
                      {/* Post'a Ekle Button - Sadece onMediaSelect varsa göster */}
                      {onMediaSelect && (
                        <motion.button
                          onClick={() => handleSelectForPost(item)}
                          whileHover={{ scale: 1.02, y: -1 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full text-sm px-4 py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-500 via-purple-600 to-violet-600 text-white shadow-xl hover:shadow-purple-500/25 transition-all duration-300 relative overflow-hidden group"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                          <div className="flex items-center justify-center space-x-2 relative z-10">
                            <Plus size={16} className="group-hover:rotate-90 transition-transform duration-300" />
                            <span>Post'a Ekle</span>
                          </div>
                        </motion.button>
                      )}

                      {/* Kütüphane Status Buttons */}
                      <div className="grid grid-cols-2 gap-2">
                        {getStatusOptions(item.type).map((option, index) => (
                          <motion.button
                            key={option.value}
                            onClick={() => handleAddToLibrary(item, option.value)}
                            disabled={isAdding === item.id}
                            whileHover={{ scale: 1.05, y: -1 }}
                            whileTap={{ scale: 0.95 }}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="text-xs px-3 py-2.5 rounded-lg font-semibold bg-gradient-to-r from-blue-500 to-cyan-500 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-blue-500/25 relative overflow-hidden group"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
                            {isAdding === item.id ? (
                              <div className="flex items-center justify-center space-x-1 relative z-10">
                                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                <span className="text-xs">Ekleniyor...</span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center space-x-1 relative z-10">
                                <Plus size={14} className="group-hover:rotate-90 transition-transform duration-300" />
                                <span className="truncate">{option.label}</span>
                              </div>
                            )}
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ) : searchQuery && !isSearching ? (
            <div className="text-center py-8 space-y-3">
              <div className="text-4xl">🔍</div>
              <div>
                <p className={`font-medium ${theme.colors.text.primary}`}>
                  Sonuç bulunamadı
                </p>
                <p className={`text-sm mt-1 ${theme.colors.text.secondary}`}>
                  "{searchQuery}" için {searchType === 'movie' ? 'film' : searchType === 'tv' ? 'dizi' : 'kitap'} bulunamadı
                </p>
              </div>
            </div>
          ) : !searchQuery ? (
            <div className="text-center py-8 space-y-3">
              <div className="text-4xl">
                {searchType === 'movie' ? '🎬' : searchType === 'tv' ? '📺' : '📚'}
              </div>
              <div>
                <p className={`font-medium ${theme.colors.text.primary}`}>
                  {searchType === 'movie' ? 'Film' : searchType === 'tv' ? 'Dizi' : 'Kitap'} aramaya başlayın
                </p>
                <p className={`text-sm mt-1 ${theme.colors.text.secondary}`}>
                  Arama yapmaya başladığınızda sonuçlar gerçek zamanlı olarak görünecek
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </motion.div>
    </div>,
    document.body
  );
};
