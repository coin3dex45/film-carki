'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  Bell, 
  Film, 
  Users, 
  Heart, 
  MessageCircle,
  Clock,
  Check,
  Trash2,
  UserPlus,
  Star
} from 'lucide-react'
import { useSession } from 'next-auth/react'
import { useTheme } from '@/core/config/ThemeContext'

interface Notification {
  id: string
  type: 'friend_request' | 'recommendation' | 'like' | 'comment' | 'follow'
  title: string
  message: string
  read: boolean
  createdAt: string
  data?: string // JSON string that can be parsed
}

interface NotificationsModalProps {
  isOpen: boolean
  onClose: () => void
  notifications: Notification[]
  onMarkAsRead: (id: string) => void
  onMarkAllAsRead: () => void
  onDeleteNotification: (id: string) => void
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification
}) => {
  const { theme } = useTheme()
  const { data: session } = useSession()

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'friend_request':
        return <UserPlus className="w-5 h-5 text-blue-500" />
      case 'recommendation':
        return <Film className="w-5 h-5 text-purple-500" />
      case 'like':
        return <Heart className="w-5 h-5 text-red-500" />
      case 'comment':
        return <MessageCircle className="w-5 h-5 text-green-500" />
      case 'follow':
        return <Users className="w-5 h-5 text-orange-500" />
      default:
        return <Bell className="w-5 h-5 text-gray-500" />
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Az önce'
    if (diffInMinutes < 60) return `${diffInMinutes} dakika önce`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} saat önce`
    
    return date.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const unreadCount = notifications.filter(n => !n.read).length

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-md max-h-[80vh] ${theme.colors.background.card} rounded-2xl overflow-hidden shadow-2xl`}
        >
          {/* Header */}
          <div className={`p-6 border-b ${theme.colors.background.glass}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className={`w-6 h-6 ${theme.colors.text.primary}`} />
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
                className={`p-2 rounded-lg ${theme.colors.background.hover} ${theme.colors.text.muted} transition-colors`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Action Buttons */}
            {notifications.length > 0 && (
              <div className="flex gap-2 mt-4">
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkAllAsRead}
                    className={`flex items-center gap-1 px-3 py-2 ${theme.styles.buttonGradient} text-white rounded-lg text-sm transition-colors`}
                  >
                    <Check className="w-4 h-4" />
                    Tümünü Okundu İşaretle
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Notifications List */}
          <div className="overflow-y-auto max-h-96">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className={`w-12 h-12 ${theme.colors.text.muted} mx-auto mb-4`} />
                <p className={`${theme.colors.text.muted} text-lg font-medium`}>
                  Henüz bildiriminiz yok
                </p>
                <p className={`${theme.colors.text.muted} text-sm mt-2`}>
                  Arkadaşlarınızdan gelen öneriler ve etkileşimler burada görünecek.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200/10">
                {notifications.map((notification) => {
                  // Parse data if it's a JSON string
                  let parsedData: any = {}
                  try {
                    if (notification.data) {
                      parsedData = JSON.parse(notification.data)
                    }
                  } catch (e) {
                    console.error('Failed to parse notification data:', e)
                  }

                  return (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-4 ${!notification.read ? theme.colors.background.glass : ''} hover:${theme.colors.background.hover} transition-colors`}
                  >
                    <div className="flex gap-3">
                      {/* Icon */}
                      <div className="flex-shrink-0 mt-1">
                        {getNotificationIcon(notification.type)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className={`font-semibold ${theme.colors.text.primary} text-sm`}>
                              {notification.title}
                            </h4>
                            <p className={`${theme.colors.text.secondary} text-sm mt-1 leading-relaxed`}>
                              {notification.message}
                            </p>

                            {/* Movie/User Info */}
                            {parsedData?.movieTitle && (
                              <div className="flex items-center gap-2 mt-2 p-2 bg-black/20 rounded-lg">
                                {parsedData.moviePoster ? (
                                  <img
                                    src={`https://image.tmdb.org/t/p/w92${parsedData.moviePoster}`}
                                    alt={parsedData.movieTitle}
                                    className="w-8 h-12 object-cover rounded"
                                  />
                                ) : (
                                  <div className="w-8 h-12 bg-gray-600 rounded flex items-center justify-center">
                                    <Film className="w-4 h-4 text-gray-300" />
                                  </div>
                                )}
                                <span className={`text-sm font-medium ${theme.colors.text.primary}`}>
                                  {parsedData.movieTitle}
                                </span>
                              </div>
                            )}

                            <div className="flex items-center gap-4 mt-3">
                              <span className={`flex items-center gap-1 text-xs ${theme.colors.text.muted}`}>
                                <Clock className="w-3 h-3" />
                                {formatTime(notification.createdAt)}
                              </span>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1 ml-2">
                            {!notification.read && (
                              <button
                                onClick={() => onMarkAsRead(notification.id)}
                                className={`p-1.5 rounded-lg ${theme.colors.background.hover} ${theme.colors.text.muted} hover:${theme.colors.text.primary} transition-colors`}
                                title="Okundu olarak işaretle"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => onDeleteNotification(notification.id)}
                              className={`p-1.5 rounded-lg ${theme.colors.background.hover} text-red-400 hover:text-red-300 transition-colors`}
                              title="Bildirimi sil"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                  )
                })}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
