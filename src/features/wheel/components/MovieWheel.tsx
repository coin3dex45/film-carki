'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Play, Pause } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';

interface MovieWheelProps {
  isSpinning: boolean;
  onSpin: () => void;
  disabled?: boolean;
}

export const MovieWheel: React.FC<MovieWheelProps> = ({
  isSpinning,
  onSpin,
  disabled = false
}) => {
  const { theme } = useTheme();

  const wheelSegments = [
    '🎬', '🎭', '🎪', '🎨', '🎯', '🎲', '🎸', '🎺',
    '🎻', '🎹', '🎤', '🎧', '🎮', '🎰', '🎳', '🎊'
  ];

  return (
    <div className="flex flex-col items-center space-y-8">
      {/* Çark */}
      <div className="relative">
        <motion.div
          className={`w-80 h-80 rounded-full border-8 border-white/20 relative overflow-hidden backdrop-blur-lg ${theme.colors.background.card}`}
          animate={{
            rotate: isSpinning ? 1800 : 0,
          }}
          transition={{
            duration: isSpinning ? 3 : 0,
            ease: "easeOut"
          }}
        >
          {/* Çark segmentleri */}
          {wheelSegments.map((emoji, index) => (
            <div
              key={index}
              className="absolute w-full h-full flex items-center justify-center text-2xl"
              style={{
                transform: `rotate(${(360 / wheelSegments.length) * index}deg)`,
                transformOrigin: 'center'
              }}
            >
              <div
                style={{
                  transform: `translateY(-120px) rotate(${-(360 / wheelSegments.length) * index}deg)`
                }}
              >
                {emoji}
              </div>
            </div>
          ))}
          
          {/* Merkez daire */}
          <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full ${theme.colors.background.hover} flex items-center justify-center text-2xl shadow-lg`}>
            🎯
          </div>
        </motion.div>

        {/* Ok işareti */}
        <div className={`absolute -top-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-white/80`} />
      </div>

      {/* Çevir butonu */}
      <motion.button
        onClick={onSpin}
        disabled={disabled || isSpinning}
        className={`px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 ${theme.colors.background.hover} ${theme.colors.text.primary} hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {isSpinning ? (
          <>
            <Pause className="inline mr-2" size={20} />
            Çark Dönüyor...
          </>
        ) : (
          <>
            <Play className="inline mr-2" size={20} />
            Çarkı Çevir!
          </>
        )}
      </motion.button>
    </div>
  );
};
