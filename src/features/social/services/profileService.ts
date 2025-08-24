import { User } from '@prisma/client'

export interface ProfileUpdateData {
  name?: string
  bio?: string
  isPrivate?: boolean
}

export interface UserProfile {
  id: string
  name: string
  email: string
  bio?: string
  isPrivate: boolean
  createdAt: string
  updatedAt: string
}

export interface UserStats {
  mediaLibrary: {
    movies: {
      total: number
      watched: number
      favorites: number
      averageRating: number
    }
    tvShows: {
      total: number
      watched: number
      favorites: number
      averageRating: number
    }
    books: {
      total: number
      completed: number
      reading: number
      favorites: number
      averageRating: number
    }
  }
  social: {
    followers: number
    following: number
    posts: number
    totalLikes: number
    totalComments: number
  }
  activity: {
    totalSpins: number
    recommendationsSent: number
    lastActiveDate: string
    joinDate: string
    streakDays: number
  }
}

export class ProfileService {
  static async getProfile(userId: string): Promise<{ user: UserProfile; stats: UserStats } | null> {
    try {
      const response = await fetch(`/api/profile/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Profil getirme hatası:', error)
      return null
    }
  }

  static async updateProfile(userId: string, data: ProfileUpdateData): Promise<UserProfile | null> {
    try {
      const response = await fetch(`/api/profile/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Profil güncelleme hatası:', error)
      return null
    }
  }

  static async checkProfilePrivacy(userId: string): Promise<{ isPrivate: boolean; canView: boolean } | null> {
    try {
      const response = await fetch(`/api/profile/${userId}/privacy`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Profil gizlilik kontrolü hatası:', error)
      return null
    }
  }

  static formatJoinDate(dateString: string): string {
    const date = new Date(dateString)
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  static calculateMembershipDuration(joinDate: string): string {
    const join = new Date(joinDate)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - join.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays < 30) {
      return `${diffDays} gün`
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30)
      return `${months} ay`
    } else {
      const years = Math.floor(diffDays / 365)
      const remainingMonths = Math.floor((diffDays % 365) / 30)
      if (remainingMonths > 0) {
        return `${years} yıl ${remainingMonths} ay`
      }
      return `${years} yıl`
    }
  }

  static getActivityLevel(stats: UserStats): 'low' | 'medium' | 'high' {
    const totalActivity = stats.activity.totalSpins + 
                         stats.mediaLibrary.movies.total + 
                         stats.mediaLibrary.tvShows.total + 
                         stats.mediaLibrary.books.total +
                         stats.social.posts

    if (totalActivity < 10) return 'low'
    if (totalActivity < 50) return 'medium'
    return 'high'
  }

  static getActivityLevelText(level: 'low' | 'medium' | 'high'): string {
    switch (level) {
      case 'low': return 'Yeni Başlayan'
      case 'medium': return 'Aktif Kullanıcı'
      case 'high': return 'Film/Dizi Uzmanı'
    }
  }

  static getCompletionRate(stats: UserStats): number {
    const totalPlanned = stats.mediaLibrary.movies.total + 
                        stats.mediaLibrary.tvShows.total + 
                        stats.mediaLibrary.books.total

    const totalCompleted = stats.mediaLibrary.movies.watched + 
                          stats.mediaLibrary.tvShows.watched + 
                          stats.mediaLibrary.books.completed

    if (totalPlanned === 0) return 0
    return Math.round((totalCompleted / totalPlanned) * 100)
  }
}

export default ProfileService
