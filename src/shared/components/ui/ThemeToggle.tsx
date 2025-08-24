'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '@/core/config/ThemeContext';

export const ThemeToggle: React.FC = () => {
  const { theme, nextTheme } = useTheme();
  
  const getThemeIcon = () => {
    return theme.icon || '🌙';
  };
  
  const handleThemeToggle = () => {
    nextTheme();
  };

  return (
    <motion.button
      onClick={handleThemeToggle}
      whileHover={{ scale: 1.1, rotate: 360 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={`
        absolute top-0 right-0 p-3 rounded-full
        transition-all duration-300
        ${theme.colors.background.glass}
        hover:${theme.colors.background.hover}
        shadow-lg backdrop-blur-md
      `}
      title={`${theme.name} teması aktif - Değiştirmek için tıklayın`}
    >
      <span className="text-2xl" role="img" aria-label={`${theme.name} tema ikonu`}>
        {getThemeIcon()}
      </span>
    </motion.button>
  );
};
