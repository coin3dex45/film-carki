'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/core/config/ThemeContext';
import { 
  X, 
  Star, 
  Calendar, 
  Clock, 
  Users, 
  Film, 
  Tv, 
  Book,
  Play,
  CheckCircle,
  BookOpen,
  MapPin,
  Heart,
  Share2,
  Edit3,
  Trash2
} from 'lucide-react';

interface MediaItem {
  id: string;
  title: string;
  type: 'movie' | 'tv' | 'book';
  status: string;
  imageUrl?: string;
  rating?: number;
  progress?: number;
  addedAt: Date;
  year?: number;
  runtime?: number;
  genres?: string[];
  authors?: string[];
  pageCount?: number;
  publisher?: string;
  overview?: string;
  voteAverage?: number;
  releaseDate?: string;
  userRating?: number;
  notes?: string;
  isFavorite?: boolean;
  tmdbId?: number;
}

interface MediaDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  media: MediaItem | null;
  isOwnProfile?: boolean;
  onEdit?: (media: MediaItem) => void;
  onDelete?: (mediaId: string) => void;
}

export const MediaDetailModal: React.FC<MediaDetailModalProps> = ({
  isOpen,
  onClose,
  media,
  isOwnProfile = false,
  onEdit,
  onDelete
}) => {
  const { theme } = useTheme();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!isOpen || !media) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'watching':
      case 'reading':
        return 'bg-green-500';
      case 'completed':
        return 'bg-blue-500';
      case 'plan_to_watch':
      case 'plan_to_read':
        return 'bg-yellow-500';
      case 'dropped':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string, type: 'movie' | 'tv' | 'book') => {
    if (type === 'book') {
      switch (status) {
        case 'reading': return 'Okuyorum';
        case 'completed': return 'Okudum';
        case 'plan_to_read': return 'Okuyacaklarım';
        case 'dropped': return 'Bıraktım';
        default: return status;
      }
    } else {
      switch (status) {
        case 'watching': return 'İzliyorum';
        case 'completed': return 'İzledim';
        case 'plan_to_watch': return 'İzleyeceklerim';
        case 'dropped': return 'Bıraktım';
        default: return status;
      }
    }
  };

  const getTypeIcon = (type: 'movie' | 'tv' | 'book') => {
    switch (type) {
      case 'movie': return Film;
      case 'tv': return Tv;
      case 'book': return Book;
    }
  };

  const TypeIcon = getTypeIcon(media.type);

  const handleDelete = () => {
    if (onDelete) {
      onDelete(media.id);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className={`${theme.colors.background.card} rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative">
            {/* Backdrop Image */}
            {media.imageUrl && media.imageUrl !== '/placeholder-book.svg' && (
              <div className="relative h-64 overflow-hidden">
                <img
                  src={media.imageUrl.includes('tmdb.org') ? media.imageUrl.replace('/w500/', '/w780/') : media.imageUrl}
                  alt={media.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Görsel yüklenemezse header'ı gizle
                    const headerDiv = e.currentTarget.closest('.relative') as HTMLElement;
                    if (headerDiv) headerDiv.style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                
                {/* Close Button */}
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 w-10 h-10 bg-black/50 hover:bg-black/70 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Action Buttons */}
                {isOwnProfile && (
                  <div className="absolute top-4 left-4 flex space-x-2">
                    <button
                      onClick={() => onEdit && onEdit(media)}
                      className="w-10 h-10 bg-black/50 hover:bg-black/70 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="w-10 h-10 bg-red-500/50 hover:bg-red-500/70 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Title and Basic Info Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <TypeIcon className="w-5 h-5 text-white" />
                        <span className={`px-3 py-1 rounded-full text-sm font-medium text-white ${getStatusColor(media.status)}`}>
                          {getStatusLabel(media.status, media.type)}
                        </span>
                        {media.isFavorite && (
                          <Heart className="w-5 h-5 text-red-500 fill-current" />
                        )}
                      </div>
                      <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">{media.title}</h1>
                      <div className="flex items-center space-x-4 text-white/80">
                        {media.year && (
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{media.year}</span>
                          </div>
                        )}
                        {media.runtime && (
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{media.runtime} dk</span>
                          </div>
                        )}
                        {media.pageCount && (
                          <div className="flex items-center space-x-1">
                            <BookOpen className="w-4 h-4" />
                            <span>{media.pageCount} sayfa</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Poster */}
                    {media.imageUrl && (
                      <div className="ml-6 hidden md:block">
                        <img
                          src={media.imageUrl}
                          alt={media.title}
                          className="w-32 h-48 object-cover rounded-lg shadow-lg"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Header Without Image veya Book Header */}
            {(!media.imageUrl || media.imageUrl === '/placeholder-book.svg' || media.type === 'book') && (
              <div className={`${media.type === 'book' ? 'bg-gradient-to-r from-purple-600 to-purple-800' : theme.colors.background.hover} p-6 border-b ${theme.colors.background.card}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    {/* Book Cover or Icon */}
                    <div className={`${media.type === 'book' ? 'bg-white/10 backdrop-blur-sm' : theme.colors.background.card} rounded-lg p-4 flex items-center justify-center`}>
                      <TypeIcon className={`w-12 h-12 ${media.type === 'book' ? 'text-white' : theme.colors.text.primary}`} />
                    </div>
                    
                    {/* Book Info */}
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium text-white ${getStatusColor(media.status)}`}>
                          {getStatusLabel(media.status, media.type)}
                        </span>
                        {media.isFavorite && (
                          <Heart className="w-5 h-5 text-red-500 fill-current" />
                        )}
                      </div>
                      
                      <h1 className={`text-2xl md:text-3xl font-bold ${media.type === 'book' ? 'text-white' : theme.colors.text.primary} mb-2`}>
                        {media.title}
                      </h1>
                      
                      {/* Book specific info */}
                      {media.type === 'book' && (
                        <div className="space-y-1">
                          {media.authors && media.authors.length > 0 && (
                            <p className="text-white/80 text-sm">
                              <span className="font-medium">Yazar:</span> {media.authors.join(', ')}
                            </p>
                          )}
                          {media.pageCount && (
                            <p className="text-white/80 text-sm">
                              <span className="font-medium">Sayfa:</span> {media.pageCount}
                            </p>
                          )}
                          {media.year && (
                            <p className="text-white/80 text-sm">
                              <span className="font-medium">Yıl:</span> {media.year}
                            </p>
                          )}
                        </div>
                      )}
                      
                      {/* Movie/TV info */}
                      {media.type !== 'book' && (
                        <div className="flex items-center space-x-4 text-gray-600 dark:text-gray-300">
                          {media.year && (
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>{media.year}</span>
                            </div>
                          )}
                          {media.runtime && (
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>{media.runtime} dk</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={onClose}
                    className={`w-10 h-10 ${media.type === 'book' ? 'bg-white/10 hover:bg-white/20 text-white' : `${theme.colors.background.hover} hover:${theme.colors.background.card} ${theme.colors.text.primary}`} rounded-full flex items-center justify-center transition-colors`}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Overview */}
                {media.overview && (
                  <div>
                    <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>Özet</h3>
                    <p className={`${theme.colors.text.secondary} leading-relaxed`}>{media.overview}</p>
                  </div>
                )}

                {/* Genres */}
                {media.genres && media.genres.length > 0 && (
                  <div>
                    <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>Türler</h3>
                    <div className="flex flex-wrap gap-2">
                      {media.genres.map((genre, index) => (
                        <span
                          key={index}
                          className={`px-3 py-1 ${theme.colors.background.hover} ${theme.colors.text.secondary} rounded-full text-sm`}
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Authors (for books) */}
                {media.authors && media.authors.length > 0 && (
                  <div>
                    <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>Yazarlar</h3>
                    <div className="flex flex-wrap gap-2">
                      {media.authors.map((author, index) => (
                        <span
                          key={index}
                          className={`px-3 py-1 ${theme.colors.background.hover} ${theme.colors.text.secondary} rounded-full text-sm`}
                        >
                          {author}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Publisher (for books) */}
                {media.publisher && (
                  <div>
                    <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>Yayınevi</h3>
                    <p className={`${theme.colors.text.secondary}`}>{media.publisher}</p>
                  </div>
                )}

                {/* User Notes */}
                {media.notes && (
                  <div>
                    <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>Notlarım</h3>
                    <div className={`${theme.colors.background.hover} rounded-lg p-4`}>
                      <p className={`${theme.colors.text.secondary} italic`}>{media.notes}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Ratings */}
                <div className={`${theme.colors.background.hover} rounded-lg p-4`}>
                  <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>Puanlar</h3>
                  <div className="space-y-3">
                    {media.userRating && (
                      <div className="flex items-center justify-between">
                        <span className={`${theme.colors.text.secondary}`}>Benim Puanım</span>
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className={`font-medium ${theme.colors.text.primary}`}>{media.userRating}/10</span>
                        </div>
                      </div>
                    )}
                    {media.voteAverage && media.type !== 'book' && (
                      <div className="flex items-center justify-between">
                        <span className={`${theme.colors.text.secondary}`}>TMDB Puanı</span>
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className={`font-medium ${theme.colors.text.primary}`}>{media.voteAverage?.toFixed(1)}/10</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress (for ongoing items) */}
                {(media.status === 'watching' || media.status === 'reading') && media.progress && (
                  <div className={`${theme.colors.background.hover} rounded-lg p-4`}>
                    <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>İlerleme</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className={`${theme.colors.text.secondary}`}>Tamamlanan</span>
                        <span className={`font-medium ${theme.colors.text.primary}`}>{media.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${media.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Stats */}
                <div className={`${theme.colors.background.hover} rounded-lg p-4`}>
                  <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>Bilgiler</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className={`${theme.colors.text.secondary}`}>Eklenme Tarihi</span>
                      <span className={`${theme.colors.text.primary}`}>
                        {new Date(media.addedAt).toLocaleDateString('tr-TR')}
                      </span>
                    </div>
                    {media.releaseDate && (
                      <div className="flex justify-between">
                        <span className={`${theme.colors.text.secondary}`}>
                          {media.type === 'book' ? 'Yayın Tarihi' : 'Çıkış Tarihi'}
                        </span>
                        <span className={`${theme.colors.text.primary}`}>
                          {new Date(media.releaseDate).toLocaleDateString('tr-TR')}
                        </span>
                      </div>
                    )}
                    {media.pageCount && media.type === 'book' && (
                      <div className="flex justify-between">
                        <span className={`${theme.colors.text.secondary}`}>Sayfa Sayısı</span>
                        <span className={`${theme.colors.text.primary}`}>{media.pageCount}</span>
                      </div>
                    )}
                    {media.tmdbId && media.type !== 'book' && (
                      <div className="flex justify-between">
                        <span className={`${theme.colors.text.secondary}`}>TMDB ID</span>
                        <span className={`${theme.colors.text.primary}`}>{media.tmdbId}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                {isOwnProfile && (
                  <div className="space-y-3">
                    <button
                      onClick={() => onEdit && onEdit(media)}
                      className="w-full bg-purple-500 hover:bg-purple-600 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Düzenle</span>
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="w-full bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Kaldır</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Delete Confirmation Modal */}
          {showDeleteConfirm && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className={`${theme.colors.background.card} rounded-lg p-6 max-w-md w-full`}>
                <h3 className={`text-lg font-semibold ${theme.colors.text.primary} mb-3`}>Medyayı Kaldır</h3>
                <p className={`${theme.colors.text.secondary} mb-6`}>
                  "{media.title}" adlı medyayı kütüphanenizden kaldırmak istediğinizden emin misiniz?
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className={`flex-1 py-2 px-4 ${theme.colors.background.hover} ${theme.colors.text.primary} rounded-lg font-medium transition-colors`}
                  >
                    İptal
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex-1 py-2 px-4 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
                  >
                    Kaldır
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
