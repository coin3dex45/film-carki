'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '@/core/config/ThemeContext';
import { LucideIcon } from 'lucide-react';

interface StandardCardProps {
  children?: React.ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

interface StatCardProps {
  icon: LucideIcon;
  title: string;
  value: string | number;
  description?: string;
  color: string;
  onClick?: () => void;
}

interface MediaCardProps {
  title: string;
  imageUrl?: string;
  rating?: number;
  year?: number;
  type?: 'movie' | 'tv' | 'book';
  onClick?: () => void;
  children?: React.ReactNode;
}

// Temel standart kart
export const StandardCard: React.FC<StandardCardProps> = ({
  children,
  className = '',
  hover = true,
  padding = 'md',
  onClick
}) => {
  const { theme } = useTheme();
  
  const paddingClasses = {
    sm: 'p-4',
    md: 'p-6', 
    lg: 'p-8'
  };

  const Component = onClick ? motion.div : 'div';
  const props = onClick ? {
    whileHover: hover ? { scale: 1.02 } : undefined,
    whileTap: { scale: 0.98 },
    onClick,
    style: { cursor: 'pointer' }
  } : {};

  return (
    <Component
      {...props}
      className={`
        ${theme.colors.background.card} 
        rounded-xl 
        ${paddingClasses[padding]}
        ${hover ? theme.colors.background.hover : ''} 
        transition-all duration-300
        border border-opacity-20
        ${className}
      `}
    >
      {children}
    </Component>
  );
};

// İstatistik kartı
export const StatCard: React.FC<StatCardProps> = ({
  icon: Icon,
  title,
  value,
  description,
  color,
  onClick
}) => {
  const { theme } = useTheme();

  return (
    <StandardCard onClick={onClick}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg bg-gradient-to-r ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className={`text-2xl font-bold ${theme.colors.text.primary}`}>
          {value}
        </div>
      </div>
      <h3 className={`font-semibold ${theme.colors.text.primary} mb-1`}>
        {title}
      </h3>
      {description && (
        <p className={`text-sm ${theme.colors.text.secondary}`}>
          {description}
        </p>
      )}
    </StandardCard>
  );
};

// Medya kartı (film/dizi/kitap için)
export const MediaCard: React.FC<MediaCardProps> = ({
  title,
  imageUrl,
  rating,
  year,
  type,
  onClick,
  children
}) => {
  const { theme } = useTheme();

  return (
    <StandardCard onClick={onClick} className="overflow-hidden">
      <div className="flex space-x-4">
        {/* Görsel */}
        <div className="flex-shrink-0">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="w-16 h-20 object-cover rounded-lg"
            />
          ) : (
            <div className={`
              w-16 h-20 rounded-lg flex items-center justify-center
              ${theme.colors.background.glass}
            `}>
              <span className={`text-xs ${theme.colors.text.muted}`}>
                {type === 'book' ? '📚' : type === 'tv' ? '📺' : '🎬'}
              </span>
            </div>
          )}
        </div>

        {/* İçerik */}
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold ${theme.colors.text.primary} line-clamp-2 mb-1`}>
            {title}
          </h3>
          
          <div className="flex items-center space-x-3 text-sm">
            {year && (
              <span className={theme.colors.text.secondary}>
                {year}
              </span>
            )}
            {rating && (
              <div className="flex items-center space-x-1">
                <span className="text-yellow-500">★</span>
                <span className={theme.colors.text.secondary}>
                  {rating.toFixed(1)}
                </span>
              </div>
            )}
          </div>

          {children}
        </div>
      </div>
    </StandardCard>
  );
};

export default StandardCard;
