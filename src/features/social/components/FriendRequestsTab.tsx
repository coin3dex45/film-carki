'use client'

import { motion } from 'framer-motion'

interface FriendRequest {
  id: string
  name: string
  email: string
  username?: string
  bio?: string
  avatar?: string
  requestDate?: string
  requestId?: string
}

interface FriendRequestsTabProps {
  friendRequests: FriendRequest[]
  onAccept: (requestId: string) => void
  onReject: (requestId: string) => void
  theme: any
}

export const FriendRequestsTab: React.FC<FriendRequestsTabProps> = ({ 
  friendRequests, 
  onAccept, 
  onReject, 
  theme 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${theme.colors.background.card} rounded-xl p-6`}
    >
      <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-4`}>
        Arkadaşlık İstekleri ({friendRequests.length})
      </h3>
      
      <div className="space-y-3">
        {friendRequests.map((request) => (
          <RequestCard
            key={request.id}
            request={request}
            onAccept={() => onAccept(request.requestId || request.id)}
            onReject={() => onReject(request.requestId || request.id)}
            theme={theme}
          />
        ))}

        {friendRequests.length === 0 && (
          <p className={`text-center ${theme.colors.text.muted} py-8`}>
            Bekleyen arkadaşlık isteğiniz yok.
          </p>
        )}
      </div>
    </motion.div>
  )
}

const RequestCard = ({ request, onAccept, onReject, theme }: {
  request: FriendRequest
  onAccept: () => void
  onReject: () => void
  theme: any
}) => (
  <div className={`${theme.colors.background.glass} rounded-lg p-4`}>
    <div className="flex items-center gap-4">
      <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${theme.colors.accent} flex items-center justify-center ${theme.colors.text.primary} font-bold`}>
        {request.name?.[0]?.toUpperCase() || 'U'}
      </div>
      <div className="flex-1">
        <h4 className={`font-semibold ${theme.colors.text.primary}`}>{request.name}</h4>
        <p className={`text-sm ${theme.colors.text.muted}`}>@{request.username || request.email.split('@')[0]}</p>
        {request.bio && <p className={`text-sm ${theme.colors.text.secondary} mt-1`}>{request.bio}</p>}
      </div>
      <div className="flex gap-2">
        <button
          onClick={onAccept}
          className="flex-1 bg-green-600 text-white py-2 px-3 rounded-lg text-sm hover:bg-green-700 transition-colors"
        >
          Kabul Et
        </button>
        <button
          onClick={onReject}
          className="flex-1 bg-red-600 text-white py-2 px-3 rounded-lg text-sm hover:bg-red-700 transition-colors"
        >
          Reddet
        </button>
      </div>
    </div>
  </div>
)
