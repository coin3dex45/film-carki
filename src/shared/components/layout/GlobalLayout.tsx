'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Header } from '@/shared/components/ui/Header';
import { AnimatedBackground } from '@/shared/components/ui/AnimatedBackground';
import { NotificationsModal } from '@/features/notifications/components/NotificationsModal';
import { PageContainer } from './PageContainer';
import { useTheme } from '@/core/config/ThemeContext';
import { usePathname } from 'next/navigation';

interface GlobalLayoutProps {
  children: React.ReactNode;
  showHeader?: boolean;
  containerWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | '6xl' | 'full';
  headerProps?: {
    onSuggestionsClick?: () => void;
    onStatsClick?: () => void;
    suggestionsCount?: number;
  };
}

export const GlobalLayout: React.FC<GlobalLayoutProps> = ({ 
  children, 
  showHeader = true,
  containerWidth = '6xl',
  headerProps 
}) => {
  const { currentTheme } = useTheme();
  const pathname = usePathname();
  const { data: session } = useSession();
  
  // Notification state
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Notifications functions
  const fetchNotifications = async () => {
    if (!session?.user?.id) return;
    
    try {
      const response = await fetch('/api/notifications');
      const data = await response.json();
      
      if (response.ok) {
        setNotifications(data.notifications || []);
      }
    } catch (error) {
      console.error('Fetch notifications error:', error);
    }
  };

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read: true })
      });
      
      if (response.ok) {
        setNotifications(prev => 
          prev.map(notif => 
            notif.id === notificationId 
              ? { ...notif, read: true }
              : notif
          )
        );
      }
    } catch (error) {
      console.error('Mark notification as read error:', error);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      const response = await fetch('/api/notifications/mark-all-read', {
        method: 'PUT'
      });
      
      if (response.ok) {
        setNotifications(prev => 
          prev.map(notif => ({ ...notif, read: true }))
        );
      }
    } catch (error) {
      console.error('Mark all notifications as read error:', error);
    }
  };

  useEffect(() => {
    if (session?.user?.id) {
      fetchNotifications();
    }
  }, [session]);
  
  // Anasayfada büyük header, diğer sayfalarda navigation header
  const isHomePage = pathname === '/';
  const notificationsCount = notifications.filter(n => !n.read).length;

  return (
    <AnimatedBackground>
      <div className="relative z-10 min-h-screen">
        {showHeader && (
          <PageContainer maxWidth={containerWidth} className="pt-8">
            <Header 
              {...headerProps}
              notificationsCount={notificationsCount}
              onNotificationsClick={() => setShowNotifications(true)}
            />
          </PageContainer>
        )}
        <PageContainer maxWidth={containerWidth} padding={!showHeader}>
          {children}
        </PageContainer>
      </div>
      
      {/* Notifications Modal */}
      <NotificationsModal
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
        onMarkAsRead={markNotificationAsRead}
        onMarkAllAsRead={markAllNotificationsAsRead}
      />
    </AnimatedBackground>
  );
};
