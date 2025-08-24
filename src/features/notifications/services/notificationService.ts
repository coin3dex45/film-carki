export interface Notification {
  id: string
  type: 'friend_request' | 'recommendation' | 'like' | 'comment' | 'follow'
  title: string
  message: string
  read: boolean
  createdAt: string
  data?: string // JSON string
}

export class NotificationService {
  private static async fetchWithAuth(url: string, options: RequestInit = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return response.json()
  }

  static async getNotifications(type: 'all' | 'unread' = 'all', page = 1, limit = 20) {
    try {
      const params = new URLSearchParams({
        type,
        page: page.toString(),
        limit: limit.toString()
      })

      const data = await this.fetchWithAuth(`/api/notifications?${params}`)
      return {
        notifications: data.notifications || [],
        unreadCount: data.unreadCount || 0,
        pagination: data.pagination
      }
    } catch (error) {
      console.error('Bildirimler yüklenirken hata:', error)
      return {
        notifications: [],
        unreadCount: 0,
        pagination: null
      }
    }
  }

  static async markAsRead(notificationId: string) {
    try {
      await this.fetchWithAuth('/api/notifications', {
        method: 'PATCH',
        body: JSON.stringify({
          action: 'markAsRead',
          notificationIds: [notificationId]
        })
      })
      return true
    } catch (error) {
      console.error('Bildirim okundu olarak işaretlenirken hata:', error)
      return false
    }
  }

  static async markAllAsRead() {
    try {
      await this.fetchWithAuth('/api/notifications', {
        method: 'PATCH',
        body: JSON.stringify({
          action: 'markAllAsRead'
        })
      })
      return true
    } catch (error) {
      console.error('Tüm bildirimler okundu olarak işaretlenirken hata:', error)
      return false
    }
  }

  static async deleteNotification(notificationId: string) {
    try {
      await this.fetchWithAuth(`/api/notifications?id=${notificationId}`, {
        method: 'DELETE'
      })
      return true
    } catch (error) {
      console.error('Bildirim silinirken hata:', error)
      return false
    }
  }

  static async sendNotification(
    userId: string,
    type: string,
    title: string,
    message: string,
    data?: any
  ) {
    try {
      const response = await this.fetchWithAuth('/api/notifications', {
        method: 'POST',
        body: JSON.stringify({
          userId,
          type,
          title,
          message,
          data
        })
      })
      return response.notification
    } catch (error) {
      console.error('Bildirim gönderilirken hata:', error)
      return null
    }
  }

  // Arkadaşlık isteği bildirimi
  static async sendFriendRequestNotification(userId: string, senderName: string) {
    return this.sendNotification(
      userId,
      'friend_request',
      'Yeni Arkadaşlık İsteği',
      `${senderName} size arkadaşlık isteği gönderdi.`,
      { senderName }
    )
  }

  // Film önerisi bildirimi
  static async sendRecommendationNotification(
    userId: string,
    senderName: string,
    movieTitle: string,
    movieId: number,
    moviePoster?: string
  ) {
    return this.sendNotification(
      userId,
      'recommendation',
      'Yeni Film Önerisi',
      `${senderName} size "${movieTitle}" filmini önerdi.`,
      {
        senderName,
        movieTitle,
        movieId,
        moviePoster
      }
    )
  }

  // Beğeni bildirimi
  static async sendLikeNotification(userId: string, senderName: string, postType: string) {
    return this.sendNotification(
      userId,
      'like',
      'Yeni Beğeni',
      `${senderName} ${postType}nizi beğendi.`,
      { senderName, postType }
    )
  }

  // Yorum bildirimi
  static async sendCommentNotification(userId: string, senderName: string, postType: string) {
    return this.sendNotification(
      userId,
      'comment',
      'Yeni Yorum',
      `${senderName} ${postType}niza yorum yaptı.`,
      { senderName, postType }
    )
  }

  // Takip bildirimi
  static async sendFollowNotification(userId: string, senderName: string) {
    return this.sendNotification(
      userId,
      'follow',
      'Yeni Takipçi',
      `${senderName} sizi takip etmeye başladı.`,
      { senderName }
    )
  }
}
