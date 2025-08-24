'use client'

import { motion } from 'framer-motion'

interface PendingRequest {
  id: string
  name: string
  email: string
  username?: string
  bio?: string
  avatar?: string
  requestDate?: string
}

interface PendingRequestsTabProps {
  pendingRequests: PendingRequest[]
  theme: any
}

export const PendingRequestsTab: React.FC<PendingRequestsTabProps> = ({ 
  pendingRequests, 
  theme 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${theme.colors.background.card} rounded-xl p-6`}
    >
      <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-4`}>
        Gönderilen İstekler ({pendingRequests.length})
      </h3>
      
      <div className="space-y-3">
        {pendingRequests.map((request) => (
          <PendingCard key={request.id} request={request} theme={theme} />
        ))}

        {pendingRequests.length === 0 && (
          <p className={`text-center ${theme.colors.text.muted} py-8`}>
            Gönderilen arkadaşlık isteğiniz yok.
          </p>
        )}
      </div>
    </motion.div>
  )
}

const PendingCard = ({ request, theme }: { request: PendingRequest, theme: any }) => (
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
        <span className={`${theme.colors.background.glass} ${theme.colors.text.muted} py-2 px-3 rounded-lg text-sm`}>
          Bekliyor...
        </span>
      </div>
    </div>
  </div>
)
