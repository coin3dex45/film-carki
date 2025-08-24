'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell, Users, Heart, MessageCircle, Star } from 'lucide-react';
import { useTheme } from '@/core/config/ThemeContext';

interface Notification {
  id: string;
  type: 'friend_request' | 'friend_accept' | 'like' | 'comment' | 'recommendation';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  fromUser?: {
    id: string;
    name: string;
    avatar?: string;
  };
  actionUrl?: string;
}

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onMarkAsRead: (notificationId: string) => void;
  onMarkAllAsRead: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead
}) => {
  const { theme } = useTheme();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'friend_request':
      case 'friend_accept':
        return <Users className="text-blue-500" size={20} />;
      case 'like':
        return <Heart className="text-red-500" size={20} />;
      case 'comment':
        return <MessageCircle className="text-green-500" size={20} />;
      case 'recommendation':
        return <Star className="text-yellow-500" size={20} />;
      default:
        return <Bell className="text-gray-500" size={20} />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-md mx-4 z-50"
          >
            <div className={`${theme.colors.background.card} rounded-xl shadow-2xl border ${theme.colors.border.main} max-h-[80vh] flex flex-col`}>
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <Bell className={theme.colors.text.primary} size={24} />
                  <h2 className={`text-xl font-bold ${theme.colors.text.primary}`}>
                    Bildirimler
                  </h2>
                  {unreadCount > 0 && (
                    <span className="px-2 py-1 bg-red-500 text-white rounded-full text-xs font-bold">
                      {unreadCount}
                    </span>
                  )}
                </div>
                <button
                  onClick={onClose}
                  className={`p-2 rounded-lg ${theme.colors.background.glass} ${theme.colors.text.secondary} hover:${theme.colors.text.primary} transition-colors`}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Actions */}
              {unreadCount > 0 && (
                <div className="p-4 border-b border-white/10">
                  <button
                    onClick={onMarkAllAsRead}
                    className="text-sm text-blue-400 hover:text-blue-300 font-medium"
                  >
                    Tümünü Okundu Olarak İşaretle
                  </button>
                </div>
              )}

              {/* Notifications List */}
              <div className="flex-1 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell className={`mx-auto mb-4 ${theme.colors.text.muted}`} size={48} />
                    <p className={`${theme.colors.text.muted}`}>
                      Henüz bildiriminiz yok
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 p-4">
                    {notifications.map((notification) => (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 rounded-lg border transition-all cursor-pointer ${
                          notification.read
                            ? `${theme.colors.background.glass} border-white/5`
                            : `${theme.colors.background.card} border-blue-500/30 bg-blue-500/5`
                        }`}
                        onClick={() => !notification.read && onMarkAsRead(notification.id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 mt-1">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className={`font-medium ${theme.colors.text.primary} mb-1`}>
                              {notification.title}
                            </h4>
                            <p className={`text-sm ${theme.colors.text.secondary} mb-2`}>
                              {notification.message}
                            </p>
                            <div className="flex items-center justify-between">
                              <span className={`text-xs ${theme.colors.text.muted}`}>
                                {new Date(notification.createdAt).toLocaleDateString('tr-TR', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
