'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Film, BookOpen, User, Users, History } from 'lucide-react';
import Link from 'next/link';
import { useTheme } from '@/core/config/ThemeContext';

interface NavigationLinksProps {
  isAuthenticated: boolean;
}

export const NavigationLinks: React.FC<NavigationLinksProps> = ({ isAuthenticated }) => {
  const { theme } = useTheme();

  const links = [
    { href: '/', icon: Film, label: 'Çark' },
    { href: '/suggestions', icon: History, label: 'Önerilerim' },
    { href: '/social', icon: Users, label: 'Sosyal' },
    { href: '/groups', icon: Users, label: 'Gruplar' },
    { href: '/profile', icon: User, label: 'Profil' },
  ];

  if (!isAuthenticated) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.6 }}
      className="flex justify-center space-x-4 mt-8"
    >
      {links.map(({ href, icon: Icon, label }) => (
        <Link key={href} href={href}>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`
              flex items-center space-x-2 px-4 py-2 rounded-lg
              transition-all duration-300 cursor-pointer
              ${theme.colors.background.glass}
              hover:${theme.colors.primary} hover:text-white
            `}
          >
            <Icon size={16} />
            <span className="text-sm font-medium">{label}</span>
          </motion.div>
        </Link>
      ))}
    </motion.div>
  );
};
