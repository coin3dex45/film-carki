'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Share2, Star, Calendar, Clock, Users } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { StandardCard } from './StandardCard';

interface PostCardProps {
  post: {
    id: string;
    content?: string;
    authorName: string;
    authorAvatar?: string;
    createdAt: string;
    likesCount: number;
    commentsCount: number;
    isLiked?: boolean;
    mediaTitle?: string;
    mediaType?: 'movie' | 'tv' | 'book';
    mediaImageUrl?: string;
    mediaRating?: number;
    mediaYear?: number;
    mediaOverview?: string;
    mediaGenres?: string[];
    mediaRuntime?: number;
    mediaStatus?: string;
  };
  onLike?: (postId: string) => void;
  onComment?: (postId: string) => void;
  onShare?: (postId: string) => void;
  onUserMention?: (username: string) => void;
}

export const EnhancedPostCard: React.FC<PostCardProps> = ({
  post,
  onLike,
  onComment,
  onShare,
  onUserMention
}) => {
  const { theme } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Bugün';
    if (diffDays === 2) return 'Dün';
    if (diffDays <= 7) return `${diffDays} gün önce`;
    return date.toLocaleDateString('tr-TR');
  };

  const getMediaTypeIcon = () => {
    switch (post.mediaType) {
      case 'movie': return '🎬';
      case 'tv': return '📺';
      case 'book': return '📚';
      default: return '🎭';
    }
  };

  const getMediaTypeLabel = () => {
    switch (post.mediaType) {
      case 'movie': return 'Film';
      case 'tv': return 'Dizi';
      case 'book': return 'Kitap';
      default: return 'Medya';
    }
  };

  const processContent = (content: string) => {
    // @kullanıcı mention'larını işle
    return content.replace(/@(\w+)/g, (match, username) => {
      return `<span class="text-blue-500 cursor-pointer hover:underline" onclick="handleUserMention('${username}')">${match}</span>`;
    });
  };

  return (
    <StandardCard className="space-y-4">
      {/* Kullanıcı Bilgileri */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {post.authorAvatar ? (
            <img
              src={post.authorAvatar}
              alt={post.authorName}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className={`
              w-10 h-10 rounded-full flex items-center justify-center
              ${theme.colors.background.glass}
            `}>
              <span className="text-sm font-medium">
                {post.authorName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div>
            <h3 className={`font-semibold ${theme.colors.text.primary}`}>
              {post.authorName}
            </h3>
            <p className={`text-xs ${theme.colors.text.secondary}`}>
              {formatDate(post.createdAt)}
            </p>
          </div>
        </div>
      </div>

      {/* Post İçeriği */}
      {post.content && (
        <div className={`${theme.colors.text.primary} leading-relaxed`}>
          <div dangerouslySetInnerHTML={{ __html: processContent(post.content) }} />
        </div>
      )}

      {/* Medya Kartı (Detaylı) */}
      {post.mediaTitle && (
        <motion.div
          layout
          className={`
            rounded-lg border p-4 cursor-pointer
            ${theme.colors.background.glass}
            border-opacity-20 hover:border-opacity-40 transition-all
          `}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex space-x-4">
            {/* Medya Görseli */}
            <div className="flex-shrink-0">
              {post.mediaImageUrl ? (
                <img
                  src={post.mediaImageUrl}
                  alt={post.mediaTitle}
                  className="w-20 h-28 object-cover rounded-lg"
                />
              ) : (
                <div className={`
                  w-20 h-28 rounded-lg flex items-center justify-center
                  ${theme.colors.background.card}
                `}>
                  <span className="text-2xl">
                    {getMediaTypeIcon()}
                  </span>
                </div>
              )}
            </div>

            {/* Medya Bilgileri */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-2">
                <span className={`
                  text-xs px-2 py-1 rounded-full
                  ${theme.colors.accent} text-white
                `}>
                  {getMediaTypeLabel()}
                </span>
                {post.mediaYear && (
                  <span className={`text-sm ${theme.colors.text.secondary}`}>
                    {post.mediaYear}
                  </span>
                )}
              </div>

              <h4 className={`font-bold ${theme.colors.text.primary} mb-2 line-clamp-2`}>
                {post.mediaTitle}
              </h4>

              {/* Rating ve temel bilgiler */}
              <div className="flex flex-wrap items-center gap-4 text-sm">
                {post.mediaRating && (
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className={theme.colors.text.secondary}>
                      {post.mediaRating.toFixed(1)}/10
                    </span>
                  </div>
                )}
                
                {post.mediaRuntime && (
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span className={theme.colors.text.secondary}>
                      {post.mediaRuntime} dk
                    </span>
                  </div>
                )}

                {post.mediaStatus && (
                  <div className="flex items-center space-x-1">
                    <Users className="w-4 h-4" />
                    <span className={theme.colors.text.secondary}>
                      {post.mediaStatus}
                    </span>
                  </div>
                )}
              </div>

              {/* Genişletilmiş bilgiler */}
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 space-y-2"
                >
                  {post.mediaOverview && (
                    <p className={`text-sm ${theme.colors.text.secondary} leading-relaxed`}>
                      {post.mediaOverview}
                    </p>
                  )}
                  
                  {post.mediaGenres && post.mediaGenres.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {post.mediaGenres.map((genre, index) => (
                        <span
                          key={index}
                          className={`
                            text-xs px-2 py-1 rounded-full
                            ${theme.colors.background.hover}
                            ${theme.colors.text.secondary}
                          `}
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Etkileşim Butonları */}
      <div className="flex items-center justify-between pt-2 border-t border-opacity-20">
        <div className="flex items-center space-x-6">
          <button
            onClick={() => onLike?.(post.id)}
            className={`
              flex items-center space-x-2 transition-colors
              ${post.isLiked 
                ? 'text-red-500' 
                : `${theme.colors.text.secondary} hover:text-red-500`
              }
            `}
          >
            <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
            <span className="text-sm">{post.likesCount}</span>
          </button>

          <button
            onClick={() => onComment?.(post.id)}
            className={`
              flex items-center space-x-2 transition-colors
              ${theme.colors.text.secondary} hover:text-blue-500
            `}
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-sm">{post.commentsCount}</span>
          </button>

          <button
            onClick={() => onShare?.(post.id)}
            className={`
              flex items-center space-x-2 transition-colors
              ${theme.colors.text.secondary} hover:text-green-500
            `}
          >
            <Share2 className="w-5 h-5" />
            <span className="text-sm">Paylaş</span>
          </button>
        </div>
      </div>
    </StandardCard>
  );
};

export default EnhancedPostCard;
