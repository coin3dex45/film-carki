'use client'

import { motion } from 'framer-motion'
import { Search, UserPlus } from 'lucide-react'

interface User {
  id: string
  name: string
  email: string
  username?: string
  bio?: string
  avatar?: string
  friendshipStatus?: string
}

interface SearchTabProps {
  searchQuery: string
  setSearchQuery: (query: string) => void
  searchResults: User[]
  searchLoading: boolean
  onSendRequest: (userId: string) => void
  theme: any
}

export const SearchTab: React.FC<SearchTabProps> = ({
  searchQuery,
  setSearchQuery,
  searchResults,
  searchLoading,
  onSendRequest,
  theme
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${theme.colors.background.card} rounded-xl p-6`}
    >
      <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-4`}>
        Kullanıcı Ara
      </h3>
      
      {/* Search Input */}
      <div className="relative mb-6">
        <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${theme.colors.text.muted}`} />
        <input
          type="text"
          placeholder="Kullanıcı adı veya e-posta ile ara..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={`w-full pl-10 pr-4 py-3 rounded-lg border ${theme.colors.background.glass} ${theme.colors.text.primary} placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500`}
        />
      </div>
      
      {/* Search Results */}
      {searchLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className={`mt-2 ${theme.colors.text.muted}`}>Aranıyor...</p>
        </div>
      ) : (
        <div className="space-y-3">
          {searchResults.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              onSendRequest={() => onSendRequest(user.id)}
              theme={theme}
            />
          ))}

          {searchQuery && searchResults.length === 0 && !searchLoading && (
            <p className={`text-center ${theme.colors.text.muted} py-8`}>
              "{searchQuery}" araması için sonuç bulunamadı.
            </p>
          )}

          {!searchQuery && (
            <p className={`text-center ${theme.colors.text.muted} py-8`}>
              Arkadaş eklemek için kullanıcı adı veya e-posta arayın.
            </p>
          )}
        </div>
      )}
    </motion.div>
  )
}

const UserCard = ({ user, onSendRequest, theme }: {
  user: User
  onSendRequest: () => void
  theme: any
}) => (
  <div className={`${theme.colors.background.glass} rounded-lg p-4`}>
    <div className="flex items-center gap-4">
      <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${theme.colors.accent} flex items-center justify-center ${theme.colors.text.primary} font-bold`}>
        {user.name?.[0]?.toUpperCase() || 'U'}
      </div>
      <div className="flex-1">
        <h4 className={`font-semibold ${theme.colors.text.primary}`}>{user.name}</h4>
        <p className={`text-sm ${theme.colors.text.muted}`}>@{user.username || user.email.split('@')[0]}</p>
        {user.bio && <p className={`text-sm ${theme.colors.text.secondary} mt-1`}>{user.bio}</p>}
      </div>
      <div className="flex gap-2">
        {user.friendshipStatus === 'none' && (
          <button
            onClick={onSendRequest}
            className={`${theme.styles.buttonGradient} text-white py-2 px-3 rounded-lg text-sm transition-colors flex items-center gap-1`}
          >
            <UserPlus className="w-4 h-4" />
            Arkadaş Ekle
          </button>
        )}
        {user.friendshipStatus === 'pending' && (
          <span className={`${theme.colors.background.glass} ${theme.colors.text.muted} py-2 px-3 rounded-lg text-sm`}>
            İstek Gönderildi
          </span>
        )}
      </div>
    </div>
  </div>
)
