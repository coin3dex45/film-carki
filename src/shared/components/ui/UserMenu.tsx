'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LogOut, User } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import Link from 'next/link';
import { useTheme } from '@/core/config/ThemeContext';

interface UserMenuProps {
  userEmail?: string | null;
}

export const UserMenu: React.FC<UserMenuProps> = ({ userEmail }) => {
  const { theme } = useTheme();
  const { data: session } = useSession();

  const handleSignOut = () => {
    signOut({ callbackUrl: '/auth/signin' });
  };

  if (!userEmail) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4, duration: 0.6 }}
      className="absolute top-0 left-0 flex items-center space-x-3"
    >
      <div className={`
        px-3 py-2 rounded-lg
        ${theme.colors.background.glass}
        backdrop-blur-md
      `}>
        <span className={`text-sm ${theme.colors.text.secondary}`}>
          {userEmail}
        </span>
      </div>

      {/* Profile Link */}
      <Link href="/profile">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`
            p-2 rounded-lg
            transition-all duration-300
            ${theme.colors.background.glass}
            hover:${theme.colors.primary} hover:text-white
            backdrop-blur-md
          `}
          title="Profil"
        >
          <User size={16} />
        </motion.button>
      </Link>
      
      <motion.button
        onClick={handleSignOut}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`
          p-2 rounded-lg
          transition-all duration-300
          ${theme.colors.background.glass}
          hover:bg-red-500 hover:text-white
          backdrop-blur-md
        `}
        title="Çıkış Yap"
      >
        <LogOut size={16} />
      </motion.button>
    </motion.div>
  );
};
