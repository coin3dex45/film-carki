'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/core/config/ThemeContext';
import { 
  Film, 
  Tv, 
  Book, 
  Plus,
  Play,
  CheckCircle,
  Clock,
  X,
  Star,
  Calendar
} from 'lucide-react';
import { MediaSearchModal } from './MediaSearchModal';
import { MediaDetailModal } from './MediaDetailModal';

interface MediaItem {
  id: string;
  title: string;
  type: 'movie' | 'tv' | 'book';
  status: 'watching' | 'completed' | 'plan_to_watch' | 'dropped' | 'reading' | 'plan_to_read';
  imageUrl?: string;
  rating?: number;
  progress?: number;
  addedAt: Date;
  // Film/TV için
  year?: number;
  runtime?: number;
  genres?: string[];
  // Kitap için
  authors?: string[];
  pageCount?: number;
  publisher?: string;
}

interface LibraryTabProps {
  theme: any;
  userId?: string;
}

export const LibraryTab: React.FC<LibraryTabProps> = ({ theme, userId }) => {
  const { data: session } = useSession();
  const [activeMediaType, setActiveMediaType] = useState<'movie' | 'tv' | 'book'>('movie');
  const [activeStatus, setActiveStatus] = useState<string>('all');
  const [library, setLibrary] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);

  const isOwnProfile = !userId || userId === session?.user?.id;

  const mediaTypes = [
    { id: 'movie', label: 'Filmler', icon: Film, color: 'purple' },
    { id: 'tv', label: 'Diziler', icon: Tv, color: 'blue' },
    { id: 'book', label: 'Kitaplar', icon: Book, color: 'green' }
  ];

  const getStatusOptions = (type: 'movie' | 'tv' | 'book') => {
    const baseOptions = [{ value: 'all', label: 'Tümü', icon: null }];
    
    if (type === 'book') {
      return [
        ...baseOptions,
        { value: 'reading', label: 'Okuyorum', icon: Play },
        { value: 'completed', label: 'Okudum', icon: CheckCircle },
        { value: 'plan_to_read', label: 'Okuyacaklarım', icon: Clock },
        { value: 'dropped', label: 'Bıraktım', icon: X }
      ];
    } else {
      return [
        ...baseOptions,
        { value: 'watching', label: 'İzliyorum', icon: Play },
        { value: 'completed', label: 'İzledim', icon: CheckCircle },
        { value: 'plan_to_watch', label: 'İzleyeceklerim', icon: Clock },
        { value: 'dropped', label: 'Bıraktım', icon: X }
      ];
    }
  };

  useEffect(() => {
    loadLibrary();
  }, [activeMediaType, activeStatus, userId]);

  const loadLibrary = async () => {
    try {
      setLoading(true);
      const targetUserId = userId || session?.user?.id;
      const statusParam = activeStatus === 'all' ? '' : `&status=${activeStatus}`;
      const response = await fetch(`/api/media-library?userId=${targetUserId}&type=${activeMediaType}${statusParam}`);
      
      if (response.ok) {
        const data = await response.json();
        setLibrary(data.library || []);
      }
    } catch (error) {
      console.error('Kütüphane yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMediaAdded = () => {
    loadLibrary();
    setShowMediaModal(false);
  };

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
    const options = getStatusOptions(type);
    return options.find(opt => opt.value === status)?.label || status;
  };

  const filteredLibrary = library.filter(item => 
    activeStatus === 'all' || item.status === activeStatus
  );

  const getStats = () => {
    const typeLibrary = library.filter(item => item.type === activeMediaType);
    return {
      total: typeLibrary.length,
      watching: typeLibrary.filter(item => item.status === 'watching' || item.status === 'reading').length,
      completed: typeLibrary.filter(item => item.status === 'completed').length,
      planned: typeLibrary.filter(item => item.status === 'plan_to_watch' || item.status === 'plan_to_read').length,
      dropped: typeLibrary.filter(item => item.status === 'dropped').length
    };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      {/* Media Type Tabs */}
      <div className={`${theme.colors.background.card} rounded-xl p-2 flex gap-2`}>
        {mediaTypes.map(type => (
          <motion.button
            key={type.id}
            onClick={() => {
              setActiveMediaType(type.id as any);
              setActiveStatus('all');
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all
              ${activeMediaType === type.id
                ? `bg-gradient-to-r from-${type.color}-500 to-${type.color}-600 text-white shadow-lg`
                : `${theme.colors.text.secondary} hover:${theme.colors.text.primary} ${theme.colors.background.hover}`
              }
            `}
          >
            <type.icon className="w-5 h-5" />
            <span>{type.label}</span>
            <span className={`text-xs px-2 py-1 rounded-full ${activeMediaType === type.id ? 'bg-white/20' : theme.colors.background.hover}`}>
              {library.filter(item => item.type === type.id).length}
            </span>
          </motion.button>
        ))}
      </div>

      {/* Stats Overview */}
      <div className={`${theme.colors.background.card} rounded-xl p-4`}>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center">
            <div className={`text-2xl font-bold ${theme.colors.text.primary}`}>{stats.total}</div>
            <div className={`text-sm ${theme.colors.text.secondary}`}>Toplam</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-500">{stats.watching}</div>
            <div className={`text-sm ${theme.colors.text.secondary}`}>
              {activeMediaType === 'book' ? 'Okuyor' : 'İzliyor'}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-500">{stats.completed}</div>
            <div className={`text-sm ${theme.colors.text.secondary}`}>Tamamladı</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-500">{stats.planned}</div>
            <div className={`text-sm ${theme.colors.text.secondary}`}>Planlıyor</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-500">{stats.dropped}</div>
            <div className={`text-sm ${theme.colors.text.secondary}`}>Bıraktı</div>
          </div>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className={`${theme.colors.background.card} rounded-xl p-2 flex flex-wrap gap-2`}>
        {getStatusOptions(activeMediaType).map(status => (
          <motion.button
            key={status.value}
            onClick={() => setActiveStatus(status.value)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all
              ${activeStatus === status.value
                ? 'bg-purple-500 text-white shadow-lg'
                : `${theme.colors.text.secondary} hover:${theme.colors.text.primary} ${theme.colors.background.hover}`
              }
            `}
          >
            {status.icon && <status.icon className="w-4 h-4" />}
            <span>{status.label}</span>
            {status.value !== 'all' && (
              <span className={`text-xs px-2 py-1 rounded-full ${activeStatus === status.value ? 'bg-white/20' : theme.colors.background.hover}`}>
                {library.filter(item => item.status === status.value).length}
              </span>
            )}
          </motion.button>
        ))}
      </div>

      {/* Add Media Button - sadece kendi profili için */}
      {isOwnProfile && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowMediaModal(true)}
          className={`w-full ${theme.colors.background.card} rounded-xl p-6 border-2 border-dashed ${theme.colors.background.hover} ${theme.colors.text.muted} hover:border-purple-500 hover:text-purple-500 transition-all text-center`}
        >
          <div className="flex items-center justify-center space-x-3">
            <Plus className="w-6 h-6" />
            <span className="text-lg font-medium">
              {activeMediaType === 'movie' ? 'Film Ekle' : 
               activeMediaType === 'tv' ? 'Dizi Ekle' : 'Kitap Ekle'}
            </span>
          </div>
          <p className="mt-2 text-sm opacity-70">
            Kütüphanenize yeni {activeMediaType === 'movie' ? 'film' : 
                                activeMediaType === 'tv' ? 'dizi' : 'kitap'} ekleyin
          </p>
        </motion.button>
      )}

      {/* Library Content */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className={`${theme.colors.background.card} rounded-lg p-4 animate-pulse`}
              >
                <div className="w-full h-32 bg-gray-300 dark:bg-gray-600 rounded-lg mb-2"></div>
                <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-1/2"></div>
              </div>
            ))}
          </motion.div>
        ) : filteredLibrary.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${theme.colors.background.card} rounded-xl p-12 text-center`}
          >
            {activeMediaType === 'movie' ? (
              <Film className={`w-16 h-16 mx-auto mb-4 ${theme.colors.text.muted}`} />
            ) : activeMediaType === 'tv' ? (
              <Tv className={`w-16 h-16 mx-auto mb-4 ${theme.colors.text.muted}`} />
            ) : (
              <Book className={`w-16 h-16 mx-auto mb-4 ${theme.colors.text.muted}`} />
            )}
            <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-2`}>
              {activeStatus === 'all' 
                ? `Henüz ${activeMediaType === 'movie' ? 'film' : activeMediaType === 'tv' ? 'dizi' : 'kitap'} yok`
                : `Bu kategoride ${activeMediaType === 'movie' ? 'film' : activeMediaType === 'tv' ? 'dizi' : 'kitap'} yok`
              }
            </h3>
            <p className={`${theme.colors.text.secondary} mb-6`}>
              {isOwnProfile 
                ? `İlk ${activeMediaType === 'movie' ? 'filmi' : activeMediaType === 'tv' ? 'diziyi' : 'kitabı'} siz ekleyin!`
                : `Bu kullanıcının henüz ${activeMediaType === 'movie' ? 'film' : activeMediaType === 'tv' ? 'dizi' : 'kitap'} eklenmemiş.`
              }
            </p>
            {isOwnProfile && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowMediaModal(true)}
                className="bg-purple-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-600 transition-colors"
              >
                {activeMediaType === 'movie' ? 'Film' : activeMediaType === 'tv' ? 'Dizi' : 'Kitap'} Ekle
              </motion.button>
            )}
          </motion.div>
        ) : (
          <motion.div
            key={`${activeMediaType}-${activeStatus}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            {filteredLibrary.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className={`${theme.colors.background.card} rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 group`}
              >
                {/* Media Image */}
                <div className="relative">
                  {item.imageUrl && item.imageUrl !== '/placeholder-book.svg' ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        // Görsel yüklenemezse fallback göster
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  
                  {/* Fallback Image */}
                  <div 
                    className={`w-full h-48 flex items-center justify-center ${
                      (!item.imageUrl || item.imageUrl === '/placeholder-book.svg') ? 'flex' : 'hidden'
                    } ${
                      item.type === 'book' 
                        ? 'bg-gradient-to-br from-purple-400 to-purple-600' 
                        : activeMediaType === 'movie'
                        ? 'bg-gradient-to-br from-blue-400 to-blue-600'
                        : 'bg-gradient-to-br from-green-400 to-green-600'
                    }`}
                  >
                    {item.type === 'book' ? (
                      <div className="text-center text-white">
                        <Book className="w-12 h-12 mx-auto mb-2" />
                        <div className="text-xs font-medium px-2">
                          {item.title.length > 15 ? item.title.substring(0, 15) + '...' : item.title}
                        </div>
                      </div>
                    ) : activeMediaType === 'movie' ? (
                      <Film className="w-12 h-12 text-white" />
                    ) : (
                      <Tv className="w-12 h-12 text-white" />
                    )}
                  </div>
                  
                  {/* Status Badge */}
                  <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium text-white ${getStatusColor(item.status)}`}>
                    {getStatusLabel(item.status, item.type)}
                  </div>

                  {/* Rating */}
                  {item.rating && (
                    <div className="absolute bottom-2 left-2 flex items-center space-x-1 bg-black/70 backdrop-blur-sm px-2 py-1 rounded-full">
                      <Star className="w-3 h-3 text-yellow-400 fill-current" />
                      <span className="text-white text-xs font-medium">{item.rating}</span>
                    </div>
                  )}

                  {/* Hover Overlay with Detail Button */}
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        setSelectedMedia(item);
                        setShowDetailModal(true);
                      }}
                      className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2"
                    >
                      <span>Detaylar</span>
                    </motion.button>
                  </div>
                </div>

                {/* Media Info */}
                <div className="p-3">
                  <h4 className={`font-medium text-sm ${theme.colors.text.primary} line-clamp-2 mb-1`}>
                    {item.title}
                  </h4>
                  
                  {/* Additional Info */}
                  <div className="space-y-1">
                    {item.year && (
                      <p className={`text-xs ${theme.colors.text.secondary}`}>
                        <Calendar className="w-3 h-3 inline mr-1" />
                        {item.year}
                      </p>
                    )}
                    
                    {item.authors && item.authors.length > 0 && (
                      <p className={`text-xs ${theme.colors.text.secondary} line-clamp-1`}>
                        {item.authors.join(', ')}
                      </p>
                    )}
                    
                    {item.genres && item.genres.length > 0 && (
                      <p className={`text-xs ${theme.colors.text.secondary} line-clamp-1`}>
                        {item.genres.slice(0, 2).join(', ')}
                      </p>
                    )}
                  </div>

                  {/* Progress Bar (for watching/reading items) */}
                  {(item.status === 'watching' || item.status === 'reading') && item.progress && (
                    <div className="mt-2">
                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-xs ${theme.colors.text.secondary}`}>İlerleme</span>
                        <span className={`text-xs ${theme.colors.text.secondary}`}>{item.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                        <div 
                          className="bg-purple-500 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${item.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Media Search Modal */}
      {showMediaModal && (
        <MediaSearchModal
          isOpen={showMediaModal}
          onClose={() => setShowMediaModal(false)}
          onAddSuccess={handleMediaAdded}
        />
      )}

      {/* Media Detail Modal */}
      {showDetailModal && selectedMedia && (
        <MediaDetailModal
          isOpen={showDetailModal}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedMedia(null);
          }}
          media={selectedMedia}
          isOwnProfile={isOwnProfile}
          onEdit={(media) => {
            // TODO: Implement edit functionality
            console.log('Edit media:', media);
            setShowDetailModal(false);
            setSelectedMedia(null);
          }}
          onDelete={(mediaId) => {
            // TODO: Implement delete functionality
            console.log('Delete media:', mediaId);
            loadLibrary(); // Refresh library
          }}
        />
      )}
    </div>
  );
};
