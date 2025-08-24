'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, User, ArrowLeft, Circle, MoreHorizontal } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useSocket } from '@/shared/hooks/useSocket';

interface ChatUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  isOnline?: boolean;
  lastSeen?: string;
}

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  read: boolean;
  sender?: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
}

interface ChatTabProps {
  theme: any;
  selectedFriendId?: string | null;
}

export const ChatTab: React.FC<ChatTabProps> = ({ theme, selectedFriendId }) => {
  const { data: session } = useSession();
  const [friends, setFriends] = useState<ChatUser[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatUser | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [userTyping, setUserTyping] = useState<{ [key: string]: boolean }>({});
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const {
    socket,
    joinChat,
    sendMessage: sendSocketMessage,
    markMessagesAsRead,
    startTyping,
    stopTyping,
    onNewMessage,
    onUserStatusChange,
    onUserTyping,
    onMessagesRead,
    onMessageError,
    offAllListeners,
    isConnected
  } = useSocket();

  useEffect(() => {
    // Sadece ilk yüklemede arkadaşları yükle
    if (friends.length === 0) {
      loadFriends();
    }
  }, []); // Dependency array boş - sadece ilk mount'ta çalışır

  useEffect(() => {
    // WebSocket event listeners - sadece socket değiştiğinde kurulsun
    if (!socket || !isConnected) return;

    console.log('Setting up socket listeners');

    const handleNewMessage = (message: Message) => {
      console.log('New message received:', message);
      setMessages(prev => {
        // Duplicate mesaj kontrolü
        const exists = prev.some(m => m.id === message.id);
        if (exists) return prev;
        return [...prev, message];
      });
      
      // Eğer aktif sohbetteyse mesajları okundu olarak işaretle
      if (selectedChat && message.senderId === selectedChat.id) {
        markMessagesAsRead(selectedChat.id);
      }
    };

    const handleUserStatusChange = ({ userId, status }: { userId: string; status: string }) => {
      setOnlineUsers(prev => {
        const newSet = new Set(prev);
        if (status === 'online') {
          newSet.add(userId);
        } else {
          newSet.delete(userId);
        }
        return newSet;
      });
      
      // Friends listesindeki online durumunu güncelle
      setFriends(prev => prev.map(friend => 
        friend.id === userId 
          ? { ...friend, isOnline: status === 'online' }
          : friend
      ));
    };

    const handleUserTyping = ({ userId, typing }: { userId: string; typing: boolean }) => {
      setUserTyping(prev => ({
        ...prev,
        [userId]: typing
      }));
    };

    const handleMessagesRead = ({ userId, friendId }: { userId: string; friendId: string }) => {
      setMessages(prev => prev.map(msg => 
        msg.senderId === session?.user?.id && msg.receiverId === userId
          ? { ...msg, read: true }
          : msg
      ));
    };

    const handleMessageError = (error: any) => {
      console.error('Socket message error:', error);
      alert('Mesaj gönderilemedi: ' + error.error);
    };

    // Event listener'ları kur
    onNewMessage(handleNewMessage);
    onUserStatusChange(handleUserStatusChange);
    onUserTyping(handleUserTyping);
    onMessagesRead(handleMessagesRead);
    onMessageError(handleMessageError);

    return () => {
      console.log('Cleaning up socket listeners');
      offAllListeners();
    };
  }, [socket, isConnected]); // Sadece socket değiştiğinde

  useEffect(() => {
    if (selectedFriendId && friends.length > 0) {
      const friend = friends.find(f => f.id === selectedFriendId);
      if (friend) {
        setSelectedChat(friend);
      }
    }
  }, [selectedFriendId, friends]);

  useEffect(() => {
    if (selectedChat) {
      console.log('Loading messages for chat:', selectedChat.id);
      loadMessages(selectedChat.id);
      // Sohbet odasına katıl - sadece bir kez
      joinChat(selectedChat.id);
      // Mesajları okundu olarak işaretle
      markMessagesAsRead(selectedChat.id);
    }
  }, [selectedChat?.id]); // Sadece selectedChat ID'si değiştiğinde

  useEffect(() => {
    // Messages değiştiğinde scroll down
    scrollToBottom();
  }, [messages.length]); // Sadece mesaj sayısı değiştiğinde

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadFriends = async () => {
    if (loading) return; // Zaten yükleniyor ise işlem yapma
    
    try {
      console.log('Loading friends...');
      const response = await fetch('/api/friends?type=friends');
      if (response.ok) {
        const data = await response.json();
        const friendsWithOnlineStatus = data.friends.map((friend: ChatUser) => ({
          ...friend,
          isOnline: onlineUsers.has(friend.id)
        }));
        setFriends(friendsWithOnlineStatus || []);
        console.log('Friends loaded:', friendsWithOnlineStatus.length);
      }
    } catch (error) {
      console.error('Arkadaşlar yüklenemedi:', error);
    }
  };

  const loadMessages = async (friendId: string) => {
    if (loading) return; // Zaten yükleniyor ise işlem yapma
    
    setLoading(true);
    try {
      console.log('Loading messages for friend:', friendId);
      const response = await fetch(`/api/messages?userId=${friendId}`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
        console.log('Messages loaded:', data.messages?.length || 0);
      }
    } catch (error) {
      console.error('Mesajlar yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedChat || loading) return;

    const messageContent = newMessage.trim();
    setNewMessage(''); // Clear immediately for better UX
    setLoading(true);

    try {
      // WebSocket ile mesaj gönder
      sendSocketMessage(selectedChat.id, messageContent);
      
      // Typing durumunu durdur
      stopTyping(selectedChat.id);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    } catch (error) {
      console.error('Mesaj gönderilemedi:', error);
      setNewMessage(messageContent); // Restore message if failed
      alert('Mesaj gönderilemedi. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setNewMessage(value);

    if (selectedChat && value.trim()) {
      // Yazıyor bildirimi başlat
      startTyping(selectedChat.id);
      
      // Timeout'u temizle ve yenisini ayarla
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping(selectedChat.id);
      }, 2000); // 2 saniye sonra yazıyor durumunu durdur
    } else if (selectedChat) {
      stopTyping(selectedChat.id);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return 'Az önce';
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)} saat önce`;
    } else {
      return date.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'short'
      });
    }
  };

  if (!selectedChat) {
    return (
      <div className={`${theme.colors.background.card} rounded-xl p-6`}>
        <h3 className={`text-xl font-bold ${theme.colors.text.primary} mb-6`}>
          Mesajlar
        </h3>
        
        {friends.length === 0 ? (
          <div className={`text-center py-8 ${theme.colors.text.muted}`}>
            <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Henüz arkadaşınız yok</p>
            <p className="text-sm">Arkadaş ekleyerek mesajlaşmaya başlayın</p>
          </div>
        ) : (
          <div className="space-y-3">
            {friends.map((friend) => (
              <motion.div
                key={friend.id}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedChat(friend)}
                className={`flex items-center gap-3 p-4 rounded-lg ${theme.colors.background.glass} ${theme.colors.background.hover} cursor-pointer transition-all duration-200`}
              >
                <div className="relative">
                  <div className={`w-12 h-12 bg-gradient-to-br ${theme.colors.accent} rounded-full flex items-center justify-center ${theme.colors.text.primary} text-lg font-bold`}>
                    {friend.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  {friend.isOnline && (
                    <Circle className="absolute -bottom-1 -right-1 w-4 h-4 text-green-500 fill-current" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className={`font-medium ${theme.colors.text.primary} truncate`}>
                    {friend.name}
                  </h4>
                  <p className={`text-sm ${theme.colors.text.secondary} truncate`}>
                    {friend.isOnline ? 'Çevrimiçi' : friend.lastSeen ? formatTime(friend.lastSeen) : 'Çevrimdışı'}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`${theme.colors.background.card} rounded-xl overflow-hidden`}>
      {/* Chat Header */}
      <div className={`p-4 border-b ${theme.colors.background.glass} flex items-center gap-3`}>
        <button
          onClick={() => setSelectedChat(null)}
          className={`p-2 rounded-lg ${theme.colors.background.hover} ${theme.colors.text.primary}`}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="relative">
          <div className={`w-10 h-10 bg-gradient-to-br ${theme.colors.accent} rounded-full flex items-center justify-center ${theme.colors.text.primary} font-bold`}>
            {selectedChat.name?.[0]?.toUpperCase() || 'U'}
          </div>
          {selectedChat.isOnline && (
            <Circle className="absolute -bottom-1 -right-1 w-3 h-3 text-green-500 fill-current" />
          )}
        </div>
        <div>
          <h3 className={`font-medium ${theme.colors.text.primary}`}>
            {selectedChat.name}
          </h3>
          <p className={`text-sm ${theme.colors.text.secondary}`}>
            {selectedChat.isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="h-96 overflow-y-auto p-4 space-y-4">
        {loading ? (
          <div className={`text-center ${theme.colors.text.muted}`}>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-2"></div>
            Mesajlar yükleniyor...
          </div>
        ) : messages.length === 0 ? (
          <div className={`text-center py-8 ${theme.colors.text.muted}`}>
            <p>Henüz mesaj yok</p>
            <p className="text-sm">İlk mesajı göndererek sohbeti başlatın</p>
          </div>
        ) : (
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.senderId === session?.user?.id ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                    message.senderId === session?.user?.id
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                      : `${theme.colors.background.glass} ${theme.colors.text.primary}`
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                  <p className={`text-xs mt-1 ${
                    message.senderId === session?.user?.id 
                      ? 'text-white/70' 
                      : theme.colors.text.muted
                  }`}>
                    {formatTime(message.createdAt)}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
        
        {/* Typing Indicator */}
        {selectedChat && userTyping[selectedChat.id] && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex justify-start"
          >
            <div className={`px-4 py-2 rounded-2xl ${theme.colors.background.glass} ${theme.colors.text.secondary}`}>
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className={`p-4 border-t ${theme.colors.background.glass}`}>
        {/* Connection Status */}
        <div className={`text-xs mb-2 flex items-center gap-2 ${theme.colors.text.muted}`}>
          <Circle className={`w-2 h-2 ${isConnected ? 'text-green-500 fill-current' : 'text-red-500 fill-current'}`} />
          {isConnected ? 'Bağlı' : 'Bağlantı kesildi'}
        </div>
        
        <div className="flex gap-2">
          <textarea
            value={newMessage}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Mesajınızı yazın..."
            className={`flex-1 px-4 py-2 ${theme.colors.background.hover} rounded-lg ${theme.colors.text.primary} placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none`}
            rows={1}
          />
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim() || loading || !isConnected}
            className={`px-4 py-2 ${theme.styles.buttonGradient} text-white rounded-lg hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
