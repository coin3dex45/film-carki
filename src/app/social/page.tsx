'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useTheme } from '@/core/config/ThemeContext'

// Components
import { SocialTabs } from '@/features/social/components/SocialTabs'
import { FriendsTab } from '@/features/social/components/FriendsTab'
import { FriendRequestsTab } from '@/features/social/components/FriendRequestsTab'
import { PendingRequestsTab } from '@/features/social/components/PendingRequestsTab'
import { RecommendationsTab } from '@/features/social/components/RecommendationsTab'
import { SearchTab } from '@/features/social/components/SearchTab'
import { ChatTab } from '@/features/social/components/ChatTab'

interface Friend {
  id: string
  name: string
  email: string
  username?: string
  bio?: string
  avatar?: string
  friendshipDate?: string
  requestDate?: string
  requestId?: string
}

interface User {
  id: string
  name: string
  email: string
  username?: string
  bio?: string
  avatar?: string
  friendshipStatus?: 'none' | 'pending' | 'friends'
}

interface Recommendation {
  id: string
  movieId: number
  movieTitle: string
  movieType: string
  moviePoster?: string
  movieOverview?: string
  movieRating?: number
  message?: string
  isRead: boolean
  readAt?: string
  createdAt: string
  sender: {
    id: string
    name: string
    email: string
    avatar?: string
  }
}

export default function SocialPage() {
  const { data: session } = useSession()
  const { theme } = useTheme()
  const [activeTab, setActiveTab] = useState('friends')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<User[]>([])
  const [friends, setFriends] = useState<Friend[]>([])
  const [pendingRequests, setPendingRequests] = useState<Friend[]>([])
  const [friendRequests, setFriendRequests] = useState<Friend[]>([])
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])
  const [showNotifications, setShowNotifications] = useState(false)
  const [chatSelectedFriend, setChatSelectedFriend] = useState<string | null>(null)

  // Friends fetch function
  const fetchFriends = async (type: string = 'friends') => {
    if (!session?.user?.id) return

    try {
      const response = await fetch(`/api/friends?type=${type}`)
      const data = await response.json()

      if (response.ok) {
        switch (type) {
          case 'friends':
            setFriends(data.friends || [])
            break
          case 'pending':
            setPendingRequests(data.friends || [])
            break
          case 'requests':
            setFriendRequests(data.friends || [])
            break
        }
      } else {
        console.error('Friends fetch error:', data.error)
      }
    } catch (error) {
      console.error('Friends fetch error:', error)
    }
  }

  // User search function
  const searchUsers = async (query: string) => {
    if (!query.trim() || !session?.user?.id) {
      setSearchResults([])
      return
    }

    setSearchLoading(true)
    try {
      const response = await fetch(`/api/users/search?q=${encodeURIComponent(query)}`)
      const data = await response.json()

      if (response.ok) {
        setSearchResults(data.users || [])
      }
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setSearchLoading(false)
    }
  }

  // Recommendations fetch function
  const fetchRecommendations = async () => {
    if (!session?.user?.id) return
    
    setLoading(true)
    try {
      const response = await fetch('/api/recommendations?type=received')
      const data = await response.json()
      
      if (response.ok) {
        setRecommendations(data.recommendations || [])
      } else {
        console.error('Öneriler yüklenirken hata:', data.error)
      }
    } catch (error) {
      console.error('Öneriler yüklenirken hata oluştu:', error)
    } finally {
      setLoading(false)
    }
  }

  // Mark recommendation as read
  const markRecommendationAsRead = async (recommendationId: string) => {
    try {
      const response = await fetch(`/api/recommendations/${recommendationId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      
      if (response.ok) {
        setRecommendations(prev => 
          prev.map(rec => 
            rec.id === recommendationId 
              ? { ...rec, isRead: true, readAt: new Date().toISOString() }
              : rec
          )
        )
      }
    } catch (error) {
      console.error('Öneri okundu olarak işaretlenirken hata:', error)
    }
  }

  // Send friend request
  const sendFriendRequest = async (userId: string) => {
    try {
      const response = await fetch('/api/friends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: userId })
      })

      if (response.ok) {
        setSearchResults(prev => 
          prev.map(user => 
            user.id === userId 
              ? { ...user, friendshipStatus: 'pending' }
              : user
          )
        )
        fetchFriends('pending')
      }
    } catch (error) {
      console.error('Send friend request error:', error)
    }
  }

  // Accept friend request
  const acceptFriendRequest = async (requestId: string) => {
    try {
      const response = await fetch(`/api/friends/${requestId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'accept' })
      })

      if (response.ok) {
        fetchFriends('friends')
        fetchFriends('requests')
      }
    } catch (error) {
      console.error('Accept friend request error:', error)
    }
  }

  // Reject friend request
  const rejectFriendRequest = async (requestId: string) => {
    try {
      const response = await fetch(`/api/friends/${requestId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchFriends('requests')
      }
    } catch (error) {
      console.error('Reject friend request error:', error)
    }
  }

  // Handle message click from friends tab
  const handleMessageClick = (friendId: string) => {
    setChatSelectedFriend(friendId)
    setActiveTab('chat')
  }

  // Notifications functions
  const fetchNotifications = async () => {
    try {
      const response = await fetch('/api/notifications')
      const data = await response.json()
      
      if (response.ok) {
        setNotifications(data.notifications || [])
      }
    } catch (error) {
      console.error('Fetch notifications error:', error)
    }
  }

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read: true })
      })
      
      if (response.ok) {
        setNotifications(prev => 
          prev.map(notif => 
            notif.id === notificationId 
              ? { ...notif, read: true }
              : notif
          )
        )
      }
    } catch (error) {
      console.error('Mark notification as read error:', error)
    }
  }

  const markAllNotificationsAsRead = async () => {
    try {
      const response = await fetch('/api/notifications/mark-all-read', {
        method: 'PUT'
      })
      
      if (response.ok) {
        setNotifications(prev => 
          prev.map(notif => ({ ...notif, read: true }))
        )
      }
    } catch (error) {
      console.error('Mark all notifications as read error:', error)
    }
  }

  useEffect(() => {
    if (session?.user?.id) {
      fetchFriends('friends')
      fetchFriends('pending')
      fetchFriends('requests')
      fetchRecommendations()
      fetchNotifications()
    }
  }, [session])

  useEffect(() => {
    const debounce = setTimeout(() => {
      searchUsers(searchQuery)
    }, 300)

    return () => clearTimeout(debounce)
  }, [searchQuery])

  if (!session) {
    return (
      <div className={`min-h-screen ${theme.colors.background.main} flex items-center justify-center p-4`}>
        <div className="text-center">
          <h2 className={`text-2xl font-bold mb-4 ${theme.colors.text.primary}`}>Giriş Yapmanız Gerekiyor</h2>
          <p className={`mb-6 ${theme.colors.text.secondary}`}>Sosyal özelliklerini kullanmak için giriş yapın.</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen ${theme.colors.background.main} p-4`}>
      <div className="max-w-4xl mx-auto space-y-6 pt-8">
      {/* Tab Navigation */}
      <SocialTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        friends={friends}
        friendRequests={friendRequests}
        pendingRequests={pendingRequests}
        recommendations={recommendations}
        theme={theme}
      />

      {/* Tab Content */}
      {activeTab === 'friends' && (
        <FriendsTab 
          friends={friends} 
          theme={theme} 
          onMessageClick={handleMessageClick}
        />
      )}

      {activeTab === 'chat' && (
        <ChatTab 
          theme={theme} 
          selectedFriendId={chatSelectedFriend}
        />
      )}

      {activeTab === 'requests' && (
        <FriendRequestsTab
          friendRequests={friendRequests}
          onAccept={acceptFriendRequest}
          onReject={rejectFriendRequest}
          theme={theme}
        />
      )}

      {activeTab === 'pending' && (
        <PendingRequestsTab pendingRequests={pendingRequests} theme={theme} />
      )}

      {activeTab === 'recommendations' && (
        <RecommendationsTab
          recommendations={recommendations}
          onMarkAsRead={markRecommendationAsRead}
          loading={loading}
          theme={theme}
        />
      )}

      {activeTab === 'groups' && (
        <div className={`${theme.colors.background.card} rounded-xl p-6 text-center`}>
          <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-4`}>Gruplar</h3>
          <p className={`${theme.colors.text.muted}`}>Grup özelliği yakında eklenecek.</p>
        </div>
      )}

      {activeTab === 'search' && (
        <SearchTab
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchResults={searchResults}
          searchLoading={searchLoading}
          onSendRequest={sendFriendRequest}
          theme={theme}
        />
      )}
      </div>
    </div>
  )
}
