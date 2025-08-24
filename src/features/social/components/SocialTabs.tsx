'use client'

import { Users, UserPlus, Search, Bell, Film, Crown, MessageCircle } from 'lucide-react'

interface Tab {
  id: string
  label: string
  icon: any
  count: number
}

interface SocialTabsProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  friends: any[]
  friendRequests: any[]
  pendingRequests: any[]
  recommendations: any[]
  theme: any
}

export const SocialTabs: React.FC<SocialTabsProps> = ({
  activeTab,
  setActiveTab,
  friends,
  friendRequests,
  pendingRequests,
  recommendations,
  theme
}) => {
  const tabs: Tab[] = [
    { id: 'friends', label: 'Arkadaşlar', icon: Users, count: friends.length },
    { id: 'chat', label: 'Mesajlar', icon: MessageCircle, count: 0 },
    { id: 'requests', label: 'İstekler', icon: Bell, count: friendRequests.length },
    { id: 'pending', label: 'Bekleyenler', icon: UserPlus, count: pendingRequests.length },
    { id: 'recommendations', label: 'Gelen Öneriler', icon: Film, count: recommendations.filter(r => !r.isRead).length },
    { id: 'groups', label: 'Gruplar', icon: Crown, count: 0 },
    { id: 'search', label: 'Ara', icon: Search, count: 0 }
  ]

  return (
    <div className={`${theme.colors.background.card} rounded-xl p-2 flex flex-wrap gap-2`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
            activeTab === tab.id
              ? `${theme.styles.buttonGradient} text-white`
              : `${theme.colors.background.glass} ${theme.colors.text.primary} ${theme.colors.background.hover}`
          }`}
        >
          <tab.icon className="w-4 h-4" />
          {tab.label}
          {tab.count > 0 && (
            <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
