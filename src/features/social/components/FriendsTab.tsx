'use client'

import { motion } from 'framer-motion'
import { Users, MessageCircle, Share2 } from 'lucide-react'

interface Friend {
  id: string
  name: string
  email: string
  username?: string
  bio?: string
  avatar?: string
  friendshipDate?: string
}

interface FriendsTabProps {
  friends: Friend[]
  theme: any
  onMessageClick?: (friendId: string) => void
}

export const FriendsTab: React.FC<FriendsTabProps> = ({ friends, theme, onMessageClick }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${theme.colors.background.card} rounded-xl p-6`}
    >
      <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-4`}>Arkadaşlarım ({friends.length})</h3>
      
      <div className="space-y-3">
        {friends.map((friend) => (
          <FriendCard key={friend.id} friend={friend} theme={theme} onMessageClick={onMessageClick} />
        ))}

        {friends.length === 0 && (
          <p className={`text-center ${theme.colors.text.muted} py-8`}>
            Henüz arkadaşınız yok. Kullanıcı arayarak arkadaş ekleyebilirsiniz.
          </p>
        )}
      </div>
    </motion.div>
  )
}

const FriendCard = ({ friend, theme, onMessageClick }: { friend: Friend, theme: any, onMessageClick?: (friendId: string) => void }) => (
  <div className={`${theme.colors.background.glass} rounded-lg p-4`}>
    <div className="flex items-center gap-4">
      <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${theme.colors.accent} flex items-center justify-center ${theme.colors.text.primary} font-bold`}>
        {friend.name?.[0]?.toUpperCase() || 'U'}
      </div>
      <div className="flex-1">
        <h4 className={`font-semibold ${theme.colors.text.primary}`}>{friend.name}</h4>
        <p className={`text-sm ${theme.colors.text.muted}`}>@{friend.username || friend.email.split('@')[0]}</p>
        {friend.bio && <p className={`text-sm ${theme.colors.text.secondary} mt-1`}>{friend.bio}</p>}
      </div>
      <div className="flex gap-2">
        <button 
          onClick={() => onMessageClick?.(friend.id)}
          className={`${theme.styles.buttonGradient} text-white py-2 px-3 rounded-lg text-sm transition-colors flex items-center gap-1 hover:opacity-90`}
        >
          <MessageCircle className="w-4 h-4" />
          Mesaj
        </button>
        <button className={`${theme.styles.buttonGradient} text-white py-2 px-3 rounded-lg text-sm transition-colors flex items-center gap-1 hover:opacity-90`}>
          <Share2 className="w-4 h-4" />
          Paylaş
        </button>
      </div>
    </div>
  </div>
)
