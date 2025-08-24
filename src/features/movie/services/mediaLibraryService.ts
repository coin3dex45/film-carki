export interface MediaLibraryItem {
  id: string
  tmdbId: number
  title: string
  type: 'movie' | 'tv' | 'book'
  overview?: string
  posterPath?: string
  backdropPath?: string
  releaseDate?: string
  voteAverage?: number
  genres?: string
  status: string
  userRating?: number
  startDate?: string
  finishDate?: string
  notes?: string
  isFavorite: boolean
  author?: string
  isbn?: string
  pageCount?: number
  currentPage?: number
  createdAt: string
  updatedAt: string
}

export interface MediaLibraryStats {
  totalItems: number
  byType: {
    movie: number
    tv: number
    book: number
  }
  byStatus: {
    [key: string]: number
  }
  favorites: number
  averageRating: number
}

export interface AddMediaData {
  tmdbId: number
  title: string
  type: 'movie' | 'tv' | 'book'
  overview?: string
  posterPath?: string
  backdropPath?: string
  releaseDate?: string
  voteAverage?: number
  genres?: any[]
  status?: string
  userRating?: number
  notes?: string
  isFavorite?: boolean
  author?: string
  isbn?: string
  pageCount?: number
  currentPage?: number
}

export interface UpdateMediaData {
  status?: string
  userRating?: number
  notes?: string
  isFavorite?: boolean
  currentPage?: number
  startDate?: string
  finishDate?: string
}

export interface MediaSearchFilters {
  type?: 'all' | 'movie' | 'tv' | 'book'
  status?: string
  search?: string
  sortBy?: 'createdAt' | 'title' | 'userRating' | 'releaseDate'
  sortOrder?: 'asc' | 'desc'
}

export class MediaLibraryService {
  static async getMediaLibrary(filters?: MediaSearchFilters): Promise<{
    mediaItems: MediaLibraryItem[]
    stats: MediaLibraryStats
  } | null> {
    try {
      const params = new URLSearchParams()
      
      if (filters?.type && filters.type !== 'all') {
        params.append('type', filters.type)
      }
      if (filters?.status && filters.status !== 'all') {
        params.append('status', filters.status)
      }
      if (filters?.search) {
        params.append('search', filters.search)
      }
      if (filters?.sortBy) {
        params.append('sortBy', filters.sortBy)
      }
      if (filters?.sortOrder) {
        params.append('sortOrder', filters.sortOrder)
      }

      const response = await fetch(`/api/media-library?${params.toString()}`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Medya kütüphanesi getirme hatası:', error)
      return null
    }
  }

  static async addToLibrary(data: AddMediaData): Promise<MediaLibraryItem | null> {
    try {
      const response = await fetch('/api/media-library', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Medya ekleme hatası:', error)
      throw error
    }
  }

  static async updateMediaItem(id: string, data: UpdateMediaData): Promise<MediaLibraryItem | null> {
    try {
      const response = await fetch(`/api/media-library/${id}`, {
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
      console.error('Medya güncelleme hatası:', error)
      return null
    }
  }

  static async deleteMediaItem(id: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/media-library/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return true
    } catch (error) {
      console.error('Medya silme hatası:', error)
      return false
    }
  }

  static async getMediaItem(id: string): Promise<MediaLibraryItem | null> {
    try {
      const response = await fetch(`/api/media-library/${id}`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Medya getirme hatası:', error)
      return null
    }
  }

  static async searchMedia(query: string, type: 'movie' | 'tv' | 'book'): Promise<any[]> {
    try {
      const response = await fetch(`/api/search?query=${encodeURIComponent(query)}&type=${type}`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data.results || []
    } catch (error) {
      console.error('Medya arama hatası:', error)
      return []
    }
  }

  static getStatusOptions(type: 'movie' | 'tv' | 'book') {
    switch (type) {
      case 'movie':
        return [
          { value: 'plan_to_watch', label: 'İzlenecek' },
          { value: 'watched', label: 'İzlendi' },
          { value: 'dropped', label: 'Bırakıldı' }
        ]
      case 'tv':
        return [
          { value: 'plan_to_watch', label: 'İzlenecek' },
          { value: 'watching', label: 'İzleniyor' },
          { value: 'watched', label: 'İzlendi' },
          { value: 'dropped', label: 'Bırakıldı' }
        ]
      case 'book':
        return [
          { value: 'plan_to_read', label: 'Okunacak' },
          { value: 'reading', label: 'Okunuyor' },
          { value: 'completed', label: 'Tamamlandı' },
          { value: 'dropped', label: 'Bırakıldı' }
        ]
    }
  }

  static getStatusLabel(status: string): string {
    const statusLabels: { [key: string]: string } = {
      'plan_to_watch': 'İzlenecek',
      'watching': 'İzleniyor',
      'watched': 'İzlendi',
      'plan_to_read': 'Okunacak',
      'reading': 'Okunuyor',
      'completed': 'Tamamlandı',
      'dropped': 'Bırakıldı'
    }
    return statusLabels[status] || status
  }

  static getStatusColor(status: string): string {
    const statusColors: { [key: string]: string } = {
      'plan_to_watch': 'text-yellow-500',
      'watching': 'text-blue-500',
      'watched': 'text-green-500',
      'plan_to_read': 'text-yellow-500',
      'reading': 'text-blue-500',
      'completed': 'text-green-500',
      'dropped': 'text-red-500'
    }
    return statusColors[status] || 'text-gray-500'
  }

  static calculateProgress(item: MediaLibraryItem): number | null {
    if (item.type === 'book' && item.pageCount && item.currentPage) {
      return Math.round((item.currentPage / item.pageCount) * 100)
    }
    return null
  }

  static formatReadingTime(startDate?: string, finishDate?: string): string | null {
    if (!startDate) return null
    
    const start = new Date(startDate)
    const end = finishDate ? new Date(finishDate) : new Date()
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return '1 gün'
    if (diffDays < 30) return `${diffDays} gün`
    if (diffDays < 365) {
      const months = Math.floor(diffDays / 30)
      return `${months} ay`
    }
    
    const years = Math.floor(diffDays / 365)
    return `${years} yıl`
  }

  static getRecommendedStatus(type: 'movie' | 'tv' | 'book'): string {
    switch (type) {
      case 'movie':
        return 'plan_to_watch'
      case 'tv':
        return 'plan_to_watch'
      case 'book':
        return 'plan_to_read'
    }
  }
}

export default MediaLibraryService
