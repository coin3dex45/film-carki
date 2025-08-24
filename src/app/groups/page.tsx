'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, 
  Plus, 
  Crown, 
  Calendar, 
  Settings,
  Play,
  UserPlus,
  LogOut,
  Share2,
  Trophy,
  Sparkles
} from 'lucide-react'
import { useTheme } from '@/contexts/ThemeContext'

interface Group {
  id: string
  name: string
  description: string
  isPrivate: boolean
  ownerId: string
  membersCount: number
  createdAt: string
  owner: {
    id: string
    name: string
    username: string
    avatar?: string
  }
  members?: any[]
  spins?: any[]
  userRole?: string
  isMember?: boolean
  isOwner?: boolean
}

export default function GroupsPage() {
  const { data: session } = useSession()
  const { theme } = useTheme()
  const [activeTab, setActiveTab] = useState('my-groups')
  const [groups, setGroups] = useState<Group[]>([])
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [loading, setLoading] = useState(false)

  // Grupları getir
  const fetchGroups = async (type: string = 'my-groups') => {
    if (!session?.user?.id) return

    setLoading(true)
    try {
      const response = await fetch(`/api/groups?type=${type}`)
      const data = await response.json()

      if (response.ok) {
        setGroups(data.groups || [])
      } else {
        console.error('Groups fetch error:', data.error)
      }
    } catch (error) {
      console.error('Groups fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  // Grup oluştur
  const createGroup = async (groupData: any) => {
    try {
      const response = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(groupData)
      })

      if (response.ok) {
        setShowCreateModal(false)
        fetchGroups(activeTab)
      }
    } catch (error) {
      console.error('Create group error:', error)
    }
  }

  // Gruba katıl
  const joinGroup = async (groupId: string) => {
    try {
      const response = await fetch(`/api/groups/${groupId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'join' })
      })

      if (response.ok) {
        fetchGroups(activeTab)
      }
    } catch (error) {
      console.error('Join group error:', error)
    }
  }

  // Gruptan ayrıl
  const leaveGroup = async (groupId: string) => {
    try {
      const response = await fetch(`/api/groups/${groupId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        fetchGroups(activeTab)
        if (selectedGroup?.id === groupId) {
          setSelectedGroup(null)
        }
      }
    } catch (error) {
      console.error('Leave group error:', error)
    }
  }

  useEffect(() => {
    if (session?.user?.id) {
      fetchGroups(activeTab)
    }
  }, [session, activeTab])

  if (!session) {
    return (
      <GlobalLayout>
        <div className="text-center">
          <h2 className={`text-2xl font-bold mb-4 ${theme.colors.text.primary}`}>Giriş Yapmanız Gerekiyor</h2>
          <p className={`mb-6 ${theme.colors.text.secondary}`}>Grup özelliklerini kullanmak için giriş yapın.</p>
        </div>
      </GlobalLayout>
    )
  }

  return (
    <GlobalLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Tab Navigation */}
        <div className={`${theme.colors.background.card} rounded-xl p-2 flex flex-wrap gap-2`}>
          {[
            { id: 'my-groups', label: 'Gruplarım', icon: Users },
            { id: 'discover', label: 'Keşfet', icon: Sparkles },
            { id: 'create', label: 'Oluştur', icon: Plus }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => tab.id === 'create' ? setShowCreateModal(true) : setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                activeTab === tab.id && tab.id !== 'create'
                  ? `${theme.styles.buttonGradient} text-white`
                  : `${theme.colors.background.glass} ${theme.colors.text.primary} ${theme.colors.background.hover}`
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Groups Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className={theme.colors.text.muted}>Yükleniyor...</p>
            </div>
          ) : groups.length > 0 ? (
            groups.map((group) => (
              <GroupCard 
                key={group.id} 
                group={group} 
                onJoin={() => joinGroup(group.id)}
                onLeave={() => leaveGroup(group.id)}
                onSelect={() => setSelectedGroup(group)}
                theme={theme}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <Users className={`w-16 h-16 mx-auto mb-4 ${theme.colors.text.muted}`} />
              <p className={`text-lg ${theme.colors.text.muted} mb-2`}>
                {activeTab === 'my-groups' ? 'Henüz bir grubunuz yok' : 'Keşfedilecek grup bulunamadı'}
              </p>
              <p className={`${theme.colors.text.muted} mb-4`}>
                {activeTab === 'my-groups' 
                  ? 'Yeni bir grup oluşturun veya mevcut gruplara katılın'
                  : 'Daha sonra tekrar kontrol edin'
                }
              </p>
              {activeTab === 'my-groups' && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className={`${theme.styles.buttonGradient} text-white px-6 py-3 rounded-lg transition-all duration-200 flex items-center gap-2 mx-auto`}
                >
                  <Plus className="w-5 h-5" />
                  İlk Grubunu Oluştur
                </button>
              )}
            </div>
          )}
        </div>

        {/* Create Group Modal */}
        <AnimatePresence>
          {showCreateModal && (
            <CreateGroupModal
              onClose={() => setShowCreateModal(false)}
              onSubmit={createGroup}
              theme={theme}
            />
          )}
        </AnimatePresence>

        {/* Group Detail Modal */}
        <AnimatePresence>
          {selectedGroup && (
            <GroupDetailModal
              group={selectedGroup}
              onClose={() => setSelectedGroup(null)}
              onLeave={() => leaveGroup(selectedGroup.id)}
              theme={theme}
            />
          )}
        </AnimatePresence>
      </div>
    </GlobalLayout>
  )
}

// Group Card Component
const GroupCard = ({ group, onJoin, onLeave, onSelect, theme }: any) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className={`${theme.colors.background.card} rounded-xl p-6 cursor-pointer ${theme.colors.background.hover} transition-all duration-300`}
    onClick={onSelect}
  >
    <div className="flex items-start gap-4 mb-4">
      <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${theme.colors.accent} flex items-center justify-center text-white font-bold text-lg`}>
        {group.name[0]?.toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className={`font-bold ${theme.colors.text.primary} truncate`}>{group.name}</h3>
        <p className={`text-sm ${theme.colors.text.muted} line-clamp-2`}>
          {group.description || 'Açıklama yok'}
        </p>
      </div>
    </div>

    <div className="flex items-center justify-between text-sm">
      <div className="flex items-center gap-4">
        <span className={`flex items-center gap-1 ${theme.colors.text.secondary}`}>
          <Users className="w-4 h-4" />
          {group.membersCount}
        </span>
        {group.isOwner && (
          <span className={`flex items-center gap-1 ${theme.colors.text.accent}`}>
            <Crown className="w-4 h-4" />
            Sahibi
          </span>
        )}
      </div>
      
      <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
        {group.isMember ? (
          <button
            onClick={onLeave}
            className="text-red-400 hover:text-red-300 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onJoin}
            className={`${theme.colors.text.accent} hover:opacity-75 transition-opacity`}
          >
            <UserPlus className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  </motion.div>
)

// Create Group Modal
const CreateGroupModal = ({ onClose, onSubmit, theme }: any) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isPrivate: false
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name.trim()) {
      onSubmit(formData)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className={`${theme.colors.background.card} rounded-xl p-6 w-full max-w-md`}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-4`}>Yeni Grup Oluştur</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={`block text-sm font-medium ${theme.colors.text.secondary} mb-2`}>
              Grup Adı
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-4 py-2 ${theme.colors.background.glass} rounded-lg ${theme.colors.text.primary} placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500`}
              placeholder="Grup adını girin"
              required
            />
          </div>

          <div>
            <label className={`block text-sm font-medium ${theme.colors.text.secondary} mb-2`}>
              Açıklama
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={`w-full px-4 py-2 ${theme.colors.background.glass} rounded-lg ${theme.colors.text.primary} placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none`}
              placeholder="Grup hakkında kısa bir açıklama"
              rows={3}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="private"
              checked={formData.isPrivate}
              onChange={(e) => setFormData({ ...formData, isPrivate: e.target.checked })}
              className="w-4 h-4 text-purple-600 bg-white/10 border-white/20 rounded focus:ring-purple-500"
            />
            <label htmlFor="private" className={`text-sm ${theme.colors.text.secondary}`}>
              Özel grup (sadece davetliler katılabilir)
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 px-4 py-2 ${theme.colors.background.glass} ${theme.colors.text.primary} rounded-lg ${theme.colors.background.hover} transition-colors`}
            >
              İptal
            </button>
            <button
              type="submit"
              className={`flex-1 px-4 py-2 ${theme.styles.buttonGradient} text-white rounded-lg transition-colors`}
            >
              Oluştur
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

// Group Detail Modal
const GroupDetailModal = ({ group, onClose, onLeave, theme }: any) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
    onClick={onClose}
  >
    <motion.div
      initial={{ scale: 0.9, y: 20 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0.9, y: 20 }}
      className={`${theme.colors.background.card} rounded-xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto`}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-start gap-4 mb-6">
        <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${theme.colors.accent} flex items-center justify-center text-white font-bold text-xl`}>
          {group.name[0]?.toUpperCase()}
        </div>
        <div className="flex-1">
          <h3 className={`text-2xl font-bold ${theme.colors.text.primary} mb-2`}>{group.name}</h3>
          <p className={`${theme.colors.text.secondary} mb-2`}>
            {group.description || 'Açıklama yok'}
          </p>
          <div className="flex items-center gap-4 text-sm">
            <span className={`flex items-center gap-1 ${theme.colors.text.muted}`}>
              <Users className="w-4 h-4" />
              {group.membersCount} üye
            </span>
            <span className={`flex items-center gap-1 ${theme.colors.text.muted}`}>
              <Calendar className="w-4 h-4" />
              {new Date(group.createdAt).toLocaleDateString('tr-TR')}
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onClose}
          className={`flex-1 px-4 py-2 ${theme.colors.background.glass} ${theme.colors.text.primary} rounded-lg ${theme.colors.background.hover} transition-colors`}
        >
          Kapat
        </button>
        {group.isMember && !group.isOwner && (
          <button
            onClick={() => {
              onLeave()
              onClose()
            }}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            Gruptan Ayrıl
          </button>
        )}
      </div>
    </motion.div>
  </motion.div>
)
