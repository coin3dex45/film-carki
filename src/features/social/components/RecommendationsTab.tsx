'use client'

import { motion } from 'framer-motion'
import { Film, Star, Clock, CheckCircle } from 'lucide-react'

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

interface RecommendationsTabProps {
  recommendations: Recommendation[]
  onMarkAsRead: (id: string) => void
  loading: boolean
  theme: any
}

export const RecommendationsTab: React.FC<RecommendationsTabProps> = ({
  recommendations,
  onMarkAsRead,
  loading,
  theme
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${theme.colors.background.card} rounded-xl p-6`}
    >
      <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-4`}>
        Gelen Öneriler ({recommendations.length})
      </h3>
      
      {loading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className={`mt-2 ${theme.colors.text.muted}`}>Öneriler yükleniyor...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {recommendations.map((recommendation) => (
            <RecommendationCard
              key={recommendation.id}
              recommendation={recommendation}
              onMarkAsRead={() => onMarkAsRead(recommendation.id)}
              theme={theme}
            />
          ))}

          {recommendations.length === 0 && (
            <p className={`text-center ${theme.colors.text.muted} py-8`}>
              Henüz öneri almadınız. Arkadaşlarınız size film/dizi önerilerinde bulunabilir.
            </p>
          )}
        </div>
      )}
    </motion.div>
  )
}

const RecommendationCard = ({ recommendation, onMarkAsRead, theme }: {
  recommendation: Recommendation
  onMarkAsRead: () => void
  theme: any
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className={`${theme.colors.background.glass} rounded-lg p-4 ${!recommendation.isRead ? 'border-l-4 border-blue-500' : ''}`}>
      <div className="flex gap-4">
        {/* Movie Poster */}
        <div className="flex-shrink-0">
          {recommendation.moviePoster ? (
            <img
              src={`https://image.tmdb.org/t/p/w154${recommendation.moviePoster}`}
              alt={recommendation.movieTitle}
              className="w-16 h-24 object-cover rounded-lg"
            />
          ) : (
            <div className="w-16 h-24 bg-gray-300 rounded-lg flex items-center justify-center">
              <Film className="w-6 h-6 text-gray-500" />
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h4 className={`font-semibold ${theme.colors.text.primary} text-lg`}>
                {recommendation.movieTitle}
              </h4>
              <p className={`text-sm ${theme.colors.text.muted} capitalize`}>
                {recommendation.movieType === 'movie' ? 'Film' : 'Dizi'}
                {recommendation.movieRating && (
                  <>
                    <span className="mx-2">•</span>
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      {recommendation.movieRating.toFixed(1)}
                    </span>
                  </>
                )}
              </p>
            </div>
            
            {!recommendation.isRead && (
              <button
                onClick={onMarkAsRead}
                className={`${theme.styles.buttonGradient} text-white px-3 py-1 rounded-lg text-sm transition-colors flex items-center gap-1`}
              >
                <CheckCircle className="w-4 h-4" />
                Okundu
              </button>
            )}
          </div>
          
          {/* Sender Info */}
          <div className="flex items-center gap-2 mb-3">
            <div className={`w-6 h-6 rounded-full bg-gradient-to-r ${theme.colors.accent} flex items-center justify-center text-white text-xs font-bold`}>
              {recommendation.sender.name[0].toUpperCase()}
            </div>
            <span className={`text-sm ${theme.colors.text.secondary}`}>
              {recommendation.sender.name} tarafından önerildi
            </span>
          </div>
          
          {/* Message */}
          {recommendation.message && (
            <div className={`${theme.colors.background.card} rounded-lg p-3 mb-3`}>
              <p className={`text-sm ${theme.colors.text.primary} italic`}>
                "{recommendation.message}"
              </p>
            </div>
          )}
          
          {/* Overview */}
          {recommendation.movieOverview && (
            <p className={`text-sm ${theme.colors.text.secondary} mb-3 line-clamp-2`}>
              {recommendation.movieOverview}
            </p>
          )}
          
          {/* Date and Read Status */}
          <div className="flex items-center justify-between text-xs">
            <span className={`flex items-center gap-1 ${theme.colors.text.muted}`}>
              <Clock className="w-3 h-3" />
              {formatDate(recommendation.createdAt)}
            </span>
            
            {recommendation.isRead && recommendation.readAt && (
              <span className={`${theme.colors.text.muted}`}>
                Okundu: {formatDate(recommendation.readAt)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
