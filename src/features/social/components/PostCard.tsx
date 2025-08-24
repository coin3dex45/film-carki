'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Share2, Film, Tv, Book, Send } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';
import { PostMenu } from '@/shared/components/ui/PostMenu';
import { PostReportModal } from '@/shared/components/ui/PostReportModal';
import { PostEditModal } from '@/shared/components/ui/PostEditModal';

interface PostCardProps {
  post: {
    id: string;
    content?: string;
    mediaTitle?: string;
    mediaType?: 'movie' | 'tv' | 'book';
    mediaImageUrl?: string;
    mediaRating?: number;
    mediaYear?: number;
    mediaOverview?: string;
    mediaGenres?: string[];
    mediaCast?: string[];
    mediaDirector?: string;
    mediaCreator?: string;
    mediaSeasons?: number;
    mediaEpisodes?: number;
    mediaRuntime?: number;
    mediaLanguage?: string;
    mediaCountry?: string;
    mediaAuthors?: string[];
    mediaPublisher?: string;
    mediaPageCount?: number;
    mediaIsbn?: string;
    mediaCategories?: string[];
    user: {
      id: string;
      name: string;
      profileImage?: string;
    };
    createdAt: Date | string;
    likesCount?: number;
    commentsCount?: number;
    isLiked?: boolean;
  };
  onLike?: (postId: string) => void;
  onComment?: (postId: string) => void;
  onShare?: (postId: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onLike,
  onComment,
  onShare,
}) => {
  const { theme } = useTheme();
  
  // Post güvenlik kontrolü
  if (!post || !post.id || !post.user) {
    return null;
  }
  
  const [isLiked, setIsLiked] = useState(post.isLiked ?? false);
  const [likesCount, setLikesCount] = useState(post.likesCount ?? 0);
  const [isLiking, setIsLiking] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isCommenting, setIsCommenting] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentPost, setCurrentPost] = useState(post);

  // Post prop'u değiştiğinde state'i güncelle - daha konservatif yaklaşım
  useEffect(() => {
    if (post.id !== currentPost.id) {
      setIsLiked(post.isLiked ?? false);
      setLikesCount(post.likesCount ?? 0);
      setCurrentPost(post);
    }
  }, [post.id, post.isLiked, post.likesCount, currentPost.id]);

  const handleLike = async () => {
    if (isLiking) return;
    
    setIsLiking(true);
    const previousLiked = isLiked;
    const previousCount = likesCount;
    
    // Optimistic update
    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
    
    try {
      const response = await fetch(`/api/posts/${post.id}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      
      const data = await response.json();
      setIsLiked(data.liked);
      setLikesCount(data.likesCount);
      
      onLike?.(post.id);
    } catch (error) {
      console.error('Beğeni hatası:', error);
      setIsLiked(previousLiked);
      setLikesCount(previousCount);
    } finally {
      setIsLiking(false);
    }
  };

  const handleComment = async () => {
    if (!newComment.trim() || isCommenting) return;
    
    setIsCommenting(true);
    try {
      const response = await fetch(`/api/posts/${post.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: newComment.trim(),
        }),
      });
      
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      
      const data = await response.json();
      setComments([data.comment, ...comments]);
      setNewComment('');
      onComment?.(post.id);
    } catch (error) {
      console.error('Yorum hatası:', error);
    } finally {
      setIsCommenting(false);
    }
  };

  const loadComments = async () => {
    try {
      const response = await fetch(`/api/posts/${post.id}/comments`);
      if (response.ok) {
        const data = await response.json();
        setComments(data.comments);
      }
    } catch (error) {
      console.error('Yorumları yükleme hatası:', error);
    }
  };

  const toggleComments = () => {
    setShowComments(!showComments);
    if (!showComments && comments.length === 0) {
      loadComments();
    }
  };

  const getMediaIcon = () => {
    switch (currentPost.mediaType) {
      case 'movie':
        return <Film className="w-4 h-4 text-white" />;
      case 'tv':
        return <Tv className="w-4 h-4 text-white" />;
      case 'book':
        return <Book className="w-4 h-4 text-white" />;
      default:
        return <Film className="w-4 h-4 text-white" />;
    }
  };

  const getMediaTypeLabel = () => {
    switch (currentPost.mediaType) {
      case 'movie':
        return 'Film';
      case 'tv':
        return 'Dizi';
      case 'book':
        return 'Kitap';
      default:
        return 'Medya';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${theme.colors.background.card} rounded-2xl p-6 border border-purple-500/20 backdrop-blur-xl bg-opacity-90 shadow-xl hover:shadow-2xl transition-all duration-300`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            {post.user.profileImage ? (
              <img
                src={post.user.profileImage}
                alt={post.user.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-purple-500/20"
              />
            ) : (
              <div className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-violet-600">
                <span className="text-white font-medium text-lg">
                  {post.user.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </motion.div>
          <div>
            <h4 className={`font-semibold ${theme.colors.text.primary}`}>
              {post.user.name}
            </h4>
            <p className={`text-sm ${theme.colors.text.secondary}`}>
              {formatDistanceToNow(
                typeof post.createdAt === 'string' ? new Date(post.createdAt) : post.createdAt, 
                { addSuffix: true, locale: tr }
              )}
            </p>
          </div>
        </div>
        <PostMenu
          post={{
            id: currentPost.id,
            user: {
              id: currentPost.user.id,
              name: currentPost.user.name,
            },
          }}
          onEdit={() => setShowEditModal(true)}
          onDelete={() => {
            // Post silindikten sonra bu komponenti gizle/kaldır
            // Parent component'e bildirim gönderilebilir
          }}
          onHide={() => {
            // Post gizlendikten sonra bu komponenti gizle
            // Parent component'e bildirim gönderilebilir
          }}
          onBlock={() => {
            // Kullanıcı engellendikten sonra bu komponenti gizle
            // Parent component'e bildirim gönderilebilir
          }}
          onReport={() => setShowReportModal(true)}
          onShare={() => onShare?.(currentPost.id)}
        />
      </div>

      {/* Content */}
      {currentPost.content && (
        <div className="mb-4">
          <p className={`text-base leading-relaxed ${theme.colors.text.primary}`}>
            {currentPost.content}
          </p>
        </div>
      )}

      {/* Media Section */}
      {currentPost.mediaTitle && (
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className={`${theme.colors.background.hover} rounded-xl p-4 mb-4 border ${theme.colors.background.card} transition-all duration-300 space-y-3`}
        >
          <div className="flex space-x-4">
            {currentPost.mediaImageUrl && (
              <div className="flex-shrink-0">
                <img
                  src={currentPost.mediaImageUrl}
                  alt={currentPost.mediaTitle}
                  className="w-16 h-24 object-cover rounded-lg shadow-md"
                />
              </div>
            )}
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center space-x-2">
                <div className="p-1 rounded bg-gradient-to-r from-purple-500 to-violet-600">
                  {getMediaIcon()}
                </div>
                <span className={`text-sm font-medium ${theme.colors.text.primary}`}>
                  {getMediaTypeLabel()}
                </span>
                {currentPost.mediaYear && (
                  <span className={`text-sm ${theme.colors.text.secondary}`}>
                    • {currentPost.mediaYear}
                  </span>
                )}
              </div>
              
              <h5 className={`font-semibold text-lg ${theme.colors.text.primary}`}>
                {currentPost.mediaTitle}
              </h5>
              
              {/* Detaylı bilgiler */}
              <div className="space-y-1 text-xs">
                {post.mediaDirector && (
                  <p className={theme.colors.text.secondary}>
                    🎬 Yönetmen: {post.mediaDirector}
                  </p>
                )}
                {post.mediaCreator && (
                  <p className={theme.colors.text.secondary}>
                    👨‍💼 Yaratıcı: {post.mediaCreator}
                  </p>
                )}
                {post.mediaCast && post.mediaCast.length > 0 && (
                  <p className={theme.colors.text.secondary}>
                    🎭 Oyuncular: {post.mediaCast.slice(0, 3).join(', ')}
                  </p>
                )}
                {post.mediaGenres && post.mediaGenres.length > 0 && (
                  <p className={theme.colors.text.secondary}>
                    🎭 Türler: {post.mediaGenres.slice(0, 3).join(', ')}
                  </p>
                )}
                {post.mediaRuntime && (
                  <p className={theme.colors.text.secondary}>
                    ⏱️ Süre: {post.mediaRuntime} dakika
                  </p>
                )}
                {post.mediaSeasons && (
                  <p className={theme.colors.text.secondary}>
                    📺 {post.mediaSeasons} sezon
                    {post.mediaEpisodes && ` • ${post.mediaEpisodes} bölüm`}
                  </p>
                )}
                {post.mediaAuthors && post.mediaAuthors.length > 0 && (
                  <p className={theme.colors.text.secondary}>
                    👤 Yazar: {post.mediaAuthors.join(', ')}
                  </p>
                )}
                {post.mediaPublisher && (
                  <p className={theme.colors.text.secondary}>
                    📚 Yayınevi: {post.mediaPublisher}
                  </p>
                )}
                {post.mediaPageCount && (
                  <p className={theme.colors.text.secondary}>
                    📄 {post.mediaPageCount} sayfa
                  </p>
                )}
                {post.mediaCategories && post.mediaCategories.length > 0 && (
                  <p className={theme.colors.text.secondary}>
                    📂 Kategoriler: {post.mediaCategories.slice(0, 2).join(', ')}
                  </p>
                )}
                {post.mediaRating && (
                  <div className="flex items-center space-x-1">
                    <span className="text-yellow-500">★</span>
                    <span className={theme.colors.text.secondary}>
                      {post.mediaRating.toFixed(1)}/10
                    </span>
                  </div>
                )}
                {post.mediaLanguage && (
                  <p className={theme.colors.text.secondary}>
                    🌍 Dil: {post.mediaLanguage}
                    {post.mediaCountry && ` • ${post.mediaCountry}`}
                  </p>
                )}
              </div>
              
              {post.mediaOverview && (
                <p className={`text-xs ${theme.colors.text.secondary} line-clamp-2 mt-2`}>
                  {post.mediaOverview}
                </p>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Actions */}
      <div className={`flex items-center justify-between pt-4 border-t ${theme.colors.background.hover}`}>
        <div className="flex items-center space-x-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLike}
            disabled={isLiking}
            className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all font-medium ${isLiked ? 'text-red-500 bg-red-50 dark:bg-red-900/20 shadow-lg' : `${theme.colors.text.muted} hover:text-red-500 ${theme.colors.background.hover}`} ${isLiking ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            <span>{likesCount}</span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleComments}
            className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all font-medium ${theme.colors.text.muted} hover:text-blue-500 ${theme.colors.background.hover}`}
          >
            <MessageCircle className="w-5 h-5" />
            <span>{post.commentsCount}</span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onShare?.(post.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all font-medium ${theme.colors.text.muted} hover:text-green-500 ${theme.colors.background.hover}`}
          >
            <Share2 className="w-5 h-5" />
            <span>Paylaş</span>
          </motion.button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className={`mt-4 pt-4 border-t ${theme.colors.background.hover}`}
        >
          {/* Comment Form */}
          <div className="flex space-x-3 mb-4">
            <div className="flex-1">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Yorum yazın..."
                  className={`flex-1 px-4 py-2 rounded-full border ${theme.colors.background.card} ${theme.colors.text.primary} focus:outline-none focus:ring-2 focus:ring-purple-500/50 placeholder:${theme.colors.text.muted}`}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleComment();
                    }
                  }}
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleComment}
                  disabled={!newComment.trim() || isCommenting}
                  className={`px-4 py-2 rounded-full transition-all font-medium ${newComment.trim() && !isCommenting ? 'bg-purple-500 text-white hover:bg-purple-600' : `${theme.colors.background.hover} ${theme.colors.text.muted} cursor-not-allowed`}`}
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </div>

          {/* Comments List */}
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {comments.map((comment) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex space-x-3 p-3 rounded-lg ${theme.colors.background.hover}`}
              >
                {comment.user.profileImage ? (
                  <img
                    src={comment.user.profileImage}
                    alt={comment.user.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {comment.user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className={`font-medium text-sm ${theme.colors.text.primary}`}>
                      {comment.user.name}
                    </span>
                    <span className={`text-xs ${theme.colors.text.muted}`}>
                      {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true, locale: tr })}
                    </span>
                  </div>
                  <p className={`text-sm mt-1 ${theme.colors.text.secondary}`}>
                    {comment.content}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Report Modal */}
      <PostReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        postId={currentPost.id}
        postAuthor={currentPost.user.name}
      />

      {/* Edit Modal */}
      <PostEditModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        post={{
          id: currentPost.id,
          content: currentPost.content || '',
          user: {
            id: currentPost.user.id,
            name: currentPost.user.name,
          },
        }}
        onSuccess={(updatedPost: any) => {
          setCurrentPost({ ...currentPost, content: updatedPost.content });
        }}
      />
    </motion.div>
  );
};
