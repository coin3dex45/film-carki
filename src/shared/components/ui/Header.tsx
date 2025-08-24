'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Film, BookOpen, User, LogOut, Users, Crown, Bell, TrendingUp } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { useTheme } from '@/core/config/ThemeContext';
import { themes } from '@/core/config/themes';
import Link from 'next/link';

interface HeaderProps {
  onSuggestionsClick?: () => void;
  onStatsClick?: () => void;
  suggestionsCount?: number;
  notificationsCount?: number;
  onNotificationsClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  onSuggestionsClick, 
  onStatsClick, 
  suggestionsCount = 0,
  notificationsCount = 0,
  onNotificationsClick
}) => {
  const { data: session, status } = useSession();
  const { currentTheme, theme, nextTheme } = useTheme();
  
  const getThemeIcon = () => {
    return theme.icon || '🌙';
  };
  
  const handleThemeToggle = () => {
    nextTheme();
  };

  const handleSignOut = () => {
    signOut({ callbackUrl: '/auth/signin' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="text-center mb-12 relative"
    >
      {/* Background glow effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 via-blue-600/20 to-cyan-600/20 blur-3xl -z-10" />
      
      {/* Main title */}
      <motion.div
        initial={{ scale: 0.5 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
        className="relative"
      >
        <h1 className="text-6xl md:text-8xl font-black text-white mb-6 relative">
          <span className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
            Film Çarkı
          </span>
          
          {/* Animated icons */}
          <motion.div
            animate={{ 
              rotate: 360,
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              rotate: { duration: 20, repeat: Infinity, ease: 'linear' },
              scale: { duration: 2, repeat: Infinity, ease: 'easeInOut' }
            }}
            className="absolute -top-4 -right-8 text-yellow-400"
          >
            <Sparkles size={32} />
          </motion.div>
          
          <motion.div
            animate={{ 
              rotate: -360,
              scale: [1, 1.2, 1]
            }}
            transition={{ 
              rotate: { duration: 15, repeat: Infinity, ease: 'linear' },
              scale: { duration: 3, repeat: Infinity, ease: 'easeInOut' }
            }}
            className="absolute -bottom-2 -left-6 text-blue-400"
          >
            <Film size={28} />
          </motion.div>
        </h1>
        
        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-xl md:text-2xl text-white/80 mb-8 font-light max-w-2xl mx-auto"
        >
          Sıkıldınız mı? Çarkı çevirin, rastgele film ve dizi önerilerinizi keşfedin! 
          <br />
          <span className="text-purple-300">Yüzlerce seçenek arasından size özel öneriler.</span>
        </motion.p>

        {/* Action buttons */}
        <div className="flex items-center justify-center gap-3 mt-6 flex-wrap">
          {/* Anasayfa Linki */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            <Link 
              href="/"
              className="px-4 lg:px-6 py-2 lg:py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2 text-sm lg:text-base"
            >
              <Film size={16} />
              <span className="hidden sm:inline">Anasayfa</span>
              <span className="sm:hidden">🏠</span>
            </Link>
          </motion.div>

          {/* İstatistikler */}
          {onStatsClick && session && (
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              onClick={onStatsClick}
              className="px-4 lg:px-6 py-2 lg:py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2 text-sm lg:text-base"
            >
              📊 İstatistikler
            </motion.button>
          )}

          {/* Önerilerim */}
          {session && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.9 }}
            >
              <Link
                href="/suggestions"
                className="px-4 lg:px-6 py-2 lg:py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2 text-sm lg:text-base"
              >
                <BookOpen size={16} />
                📚 Önerilerim
                {suggestionsCount > 0 && (
                  <span className="px-2 py-1 bg-purple-500 text-white rounded-full text-xs font-bold">
                    {suggestionsCount}
                  </span>
                )}
              </Link>
            </motion.div>
          )}

          {/* Sosyal Özellikler */}
          {session && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.0 }}
              >
                <Link
                  href="/social"
                  className="px-4 lg:px-6 py-2 lg:py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2 text-sm lg:text-base"
                >
                  <Users size={16} />
                  <span className="hidden sm:inline">Sosyal</span>
                  <span className="sm:hidden">👥</span>
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.05 }}
              >
                <Link
                  href="/explore"
                  className="px-4 lg:px-6 py-2 lg:py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2 text-sm lg:text-base"
                >
                  <TrendingUp size={16} />
                  <span className="hidden sm:inline">Keşfet</span>
                  <span className="sm:hidden">🔍</span>
                </Link>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.1 }}
              >
                <Link
                  href="/stats"
                  className="px-4 lg:px-6 py-2 lg:py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2 text-sm lg:text-base"
                >
                  <TrendingUp size={16} />
                  <span className="hidden sm:inline">İstatistikler</span>
                  <span className="sm:hidden">📊</span>
                </Link>
              </motion.div>
            </>
          )}

          {/* Kullanıcı Menüsü */}
          {status === 'loading' ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.3 }}
              className="px-4 lg:px-6 py-2 lg:py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white"
            >
              Yükleniyor...
            </motion.div>
          ) : session ? (
            <div className="flex items-center gap-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.3 }}
              >
                <Link
                  href="/profile"
                  className="px-4 lg:px-6 py-2 lg:py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2 text-sm lg:text-base"
                >
                  <User size={16} />
                  <span className="hidden sm:inline">
                    {session.user?.name || session.user?.username}
                  </span>
                  <span className="sm:hidden">
                    {session.user?.username}
                  </span>
                </Link>
              </motion.div>
              
              {/* Tema Değiştirici - Kullanıcı Menüsünde */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.4 }}
                onClick={handleThemeToggle}
                className="px-3 py-2 lg:py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-white/20 transition-all duration-300 flex items-center justify-center text-lg"
                title={`${theme.name} - ${theme.description}`}
              >
                <span>{getThemeIcon()}</span>
              </motion.button>
              
              {/* Bildirimler */}
              {onNotificationsClick && (
                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 1.45 }}
                  onClick={onNotificationsClick}
                  className="px-3 py-2 lg:py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-white/20 transition-all duration-300 flex items-center justify-center relative"
                  title="Bildirimler"
                >
                  <Bell size={16} />
                  {notificationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-red-500 text-white rounded-full text-xs font-bold min-w-[18px] h-[18px] flex items-center justify-center">
                      {notificationsCount > 9 ? '9+' : notificationsCount}
                    </span>
                  )}
                </motion.button>
              )}
              
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.5 }}
                onClick={handleSignOut}
                className="px-3 py-2 lg:py-3 bg-red-500/20 border border-red-500/50 rounded-full text-red-200 hover:bg-red-500/30 transition-all duration-300 flex items-center gap-2 text-sm lg:text-base"
                title="Çıkış Yap"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Çıkış</span>
              </motion.button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.3 }}
              >
                <Link
                  href="/auth/signin"
                  className="px-4 lg:px-6 py-2 lg:py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2 text-sm lg:text-base"
                >
                  <User size={16} />
                  Giriş Yap
                </Link>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1.4 }}
              >
                <Link
                  href="/auth/signup"
                  className="px-4 lg:px-6 py-2 lg:py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full hover:from-purple-600 hover:to-pink-600 transition-all duration-300 flex items-center gap-2 text-sm lg:text-base font-medium"
                >
                  ✨ Kayıt Ol
                </Link>
              </motion.div>
            </div>
          )}
        </div>
        
        {/* Decorative line */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: '200px' }}
          transition={{ duration: 1, delay: 1.2, ease: 'easeOut' }}
          className="h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent mx-auto mt-6"
        />
      </motion.div>
      
      {/* Floating particles */}
      {Array.from({ length: 6 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full opacity-60"
          style={{
            left: `${20 + i * 15}%`,
            top: `${30 + (i % 2) * 40}%`,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0.6, 1, 0.6],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 2 + i * 0.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.3,
          }}
        />
      ))}
    </motion.div>
  );
};
