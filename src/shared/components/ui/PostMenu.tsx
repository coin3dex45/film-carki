'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  EyeOff, 
  UserX, 
  Flag, 
  Share,
  Copy
} from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';
import { useSession } from 'next-auth/react';
import { useToast } from '@/shared/components/ui/Toast';
import { useClickOutside } from '@/shared/hooks/useClickOutside';

interface PostMenuProps {
  post: {
    id: string;
    user: {
      id: string;
      name: string;
    };
  };
  onEdit?: () => void;
  onDelete?: () => void;
  onHide?: () => void;
  onBlock?: () => void;
  onReport?: () => void;
  onShare?: () => void;
}

export const PostMenu: React.FC<PostMenuProps> = ({
  post,
  onEdit,
  onDelete,
  onHide,
  onBlock,
  onReport,
  onShare,
}) => {
  const { theme } = useTheme();
  const { data: session } = useSession();
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isOwnPost = session?.user?.id === post.user.id;

  useClickOutside(menuRef, () => setIsOpen(false));

  const handleEdit = () => {
    setIsOpen(false);
    onEdit?.();
  };

  const handleDelete = async () => {
    if (!confirm('Bu gönderiyi silmek istediğinizden emin misiniz?')) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/posts/${post.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Silme işlemi başarısız');
      }

      toast.success('Gönderi başarıyla silindi');
      setIsOpen(false);
      onDelete?.();
    } catch (error) {
      console.error('Post silme hatası:', error);
      toast.error('Gönderi silinirken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleHide = async () => {
    setIsLoading(true);
    try {
      // Geçici olarak basit bir confirmation ile gizleme simülasyonu
      toast.success('Gönderi gizlendi');
      setIsOpen(false);
      onHide?.();
    } catch (error) {
      console.error('Post gizleme hatası:', error);
      toast.error('Gönderi gizlenirken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBlock = async () => {
    if (!confirm(`${post.user.name} kullanıcısını engellemek istediğinizden emin misiniz?`)) {
      return;
    }

    setIsLoading(true);
    try {
      // Geçici olarak basit bir confirmation ile engelleme simülasyonu
      toast.success(`${post.user.name} başarıyla engellendi`);
      setIsOpen(false);
      onBlock?.();
    } catch (error) {
      console.error('Kullanıcı engelleme hatası:', error);
      toast.error('Kullanıcı engellenirken bir hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReport = () => {
    setIsOpen(false);
    onReport?.();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${post.user.name} kullanıcısının gönderisi`,
          text: 'Film Çarkı\'nda paylaşılan bu gönderiyi incele!',
          url: `${window.location.origin}/posts/${post.id}`,
        });
        toast.success('Gönderi paylaşıldı');
      } catch (error) {
        // Kullanıcı paylaşımı iptal etti veya hata oluştu
        console.log('Paylaşım iptal edildi:', error);
      }
    } else {
      // Web Share API desteklenmiyorsa link kopyala
      await copyPostLink();
    }
    setIsOpen(false);
    onShare?.();
  };

  const copyPostLink = async () => {
    try {
      const postUrl = `${window.location.origin}/posts/${post.id}`;
      await navigator.clipboard.writeText(postUrl);
      toast.success('Post linki kopyalandı');
      setIsOpen(false);
    } catch (error) {
      // Clipboard API desteklenmiyorsa alternatif yöntem
      const textArea = document.createElement('textarea');
      textArea.value = `${window.location.origin}/posts/${post.id}`;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast.success('Post linki kopyalandı');
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        disabled={isLoading}
        className={`
          p-2 rounded-full transition-colors
          ${theme.colors.background.hover} 
          hover:${theme.colors.background.card} 
          ${theme.colors.text.muted}
          ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <MoreHorizontal className="w-5 h-5" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15 }}
            className={`
              absolute right-0 top-full mt-2 w-56 
              ${theme.colors.background.card} 
              border border-purple-500/20 
              rounded-xl shadow-xl backdrop-blur-xl
              py-2 z-[9999]
            `}
            style={{ zIndex: 9999 }}
          >
            {isOwnPost ? (
              <>
                {/* Kendi postları için işlemler */}
                <MenuItem
                  icon={Edit}
                  label="Düzenle"
                  onClick={handleEdit}
                  theme={theme}
                />
                <MenuItem
                  icon={Trash2}
                  label="Sil"
                  onClick={handleDelete}
                  theme={theme}
                  dangerous
                />
                <div className={`border-t ${theme.colors.background.hover} my-2`} />
                <MenuItem
                  icon={Copy}
                  label="Linki Kopyala"
                  onClick={copyPostLink}
                  theme={theme}
                />
                <MenuItem
                  icon={Share}
                  label="Paylaş"
                  onClick={handleShare}
                  theme={theme}
                />
              </>
            ) : (
              <>
                {/* Başka kullanıcıların postları için işlemler */}
                <MenuItem
                  icon={EyeOff}
                  label="Gönderiyi Gizle"
                  onClick={handleHide}
                  theme={theme}
                />
                <MenuItem
                  icon={UserX}
                  label={`${post.user.name}'ı Engelle`}
                  onClick={handleBlock}
                  theme={theme}
                  dangerous
                />
                <MenuItem
                  icon={Flag}
                  label="Rapor Et"
                  onClick={handleReport}
                  theme={theme}
                  dangerous
                />
                <div className={`border-t ${theme.colors.background.hover} my-2`} />
                <MenuItem
                  icon={Copy}
                  label="Linki Kopyala"
                  onClick={copyPostLink}
                  theme={theme}
                />
                <MenuItem
                  icon={Share}
                  label="Paylaş"
                  onClick={handleShare}
                  theme={theme}
                />
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface MenuItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  theme: any;
  dangerous?: boolean;
}

const MenuItem: React.FC<MenuItemProps> = ({ 
  icon: Icon, 
  label, 
  onClick, 
  theme, 
  dangerous = false 
}) => (
  <motion.button
    whileHover={{ backgroundColor: dangerous ? 'rgba(239, 68, 68, 0.1)' : theme.colors.background.hover }}
    onClick={onClick}
    className={`
      w-full flex items-center space-x-3 px-4 py-2 text-left
      transition-colors
      ${dangerous 
        ? `text-red-500 hover:text-red-400` 
        : `${theme.colors.text.primary} hover:${theme.colors.text.secondary}`
      }
    `}
  >
    <Icon className="w-4 h-4" />
    <span className="text-sm font-medium">{label}</span>
  </motion.button>
);
