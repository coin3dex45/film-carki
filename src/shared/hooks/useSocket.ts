'use client'

import { useEffect, useRef, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'
import { useSession } from 'next-auth/react'

let socket: Socket | null = null
let isConnecting = false

export const useSocket = () => {
  const { data: session } = useSession()
  const socketRef = useRef<Socket | null>(null)
  const isInitialized = useRef(false)

  useEffect(() => {
    // Eğer session yoksa veya zaten bağlanıyorsa, işlem yapma
    if (!session?.user?.id || socket || isConnecting || isInitialized.current) {
      return
    }

    isConnecting = true
    isInitialized.current = true

    console.log('Initializing socket connection for user:', session.user.id)

    // Socket bağlantısı oluştur
    socket = io('http://localhost:3000', {
      transports: ['websocket', 'polling'],
      forceNew: false,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    })

    socketRef.current = socket

    // Bağlantı kurulduğunda kullanıcıyı online olarak işaretle
    socket.on('connect', () => {
      console.log('Socket connected:', socket?.id)
      socket?.emit('user-online', session.user.id)
      isConnecting = false
    })

    socket.on('disconnect', () => {
      console.log('Socket disconnected')
      isConnecting = false
    })

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error)
      isConnecting = false
    })

    return () => {
      // Cleanup sadece component gerçekten unmount olduğunda
      console.log('Socket cleanup called')
    }
  }, [session?.user?.id])

  const joinChat = useCallback((friendId: string) => {
    if (socket && session?.user?.id) {
      console.log('Joining chat with friend:', friendId)
      socket.emit('join-chat', {
        userId: session.user.id,
        friendId
      })
    }
  }, [session?.user?.id])

  const sendMessage = useCallback((receiverId: string, content: string) => {
    if (socket && session?.user?.id) {
      socket.emit('send-message', {
        senderId: session.user.id,
        receiverId,
        content
      })
    }
  }, [session?.user?.id])

  const markMessagesAsRead = useCallback((friendId: string) => {
    if (socket && session?.user?.id) {
      socket.emit('mark-messages-read', {
        userId: session.user.id,
        friendId
      })
    }
  }, [session?.user?.id])

  const startTyping = useCallback((receiverId: string) => {
    if (socket && session?.user?.id) {
      socket.emit('typing-start', {
        senderId: session.user.id,
        receiverId
      })
    }
  }, [session?.user?.id])

  const stopTyping = useCallback((receiverId: string) => {
    if (socket && session?.user?.id) {
      socket.emit('typing-stop', {
        senderId: session.user.id,
        receiverId
      })
    }
  }, [session?.user?.id])

  const onNewMessage = useCallback((callback: (message: any) => void) => {
    if (socket) {
      socket.on('new-message', callback)
    }
  }, [])

  const onUserStatusChange = useCallback((callback: (data: { userId: string, status: string }) => void) => {
    if (socket) {
      socket.on('user-status-change', callback)
    }
  }, [])

  const onUserTyping = useCallback((callback: (data: { userId: string, typing: boolean }) => void) => {
    if (socket) {
      socket.on('user-typing', callback)
    }
  }, [])

  const onMessagesRead = useCallback((callback: (data: { userId: string, friendId: string }) => void) => {
    if (socket) {
      socket.on('messages-read', callback)
    }
  }, [])

  const onMessageError = useCallback((callback: (error: any) => void) => {
    if (socket) {
      socket.on('message-error', callback)
    }
  }, [])

  const offAllListeners = useCallback(() => {
    if (socket) {
      socket.off('new-message')
      socket.off('user-status-change')
      socket.off('user-typing')
      socket.off('messages-read')
      socket.off('message-error')
    }
  }, [])

  // Cleanup function - sadece sayfadan çıkılırken çağrılmalı
  const cleanup = useCallback(() => {
    if (socket && socketRef.current) {
      console.log('Cleaning up socket connection')
      socket.disconnect()
      socket = null
      socketRef.current = null
      isInitialized.current = false
      isConnecting = false
    }
  }, [])

  return {
    socket: socketRef.current,
    joinChat,
    sendMessage,
    markMessagesAsRead,
    startTyping,
    stopTyping,
    onNewMessage,
    onUserStatusChange,
    onUserTyping,
    onMessagesRead,
    onMessageError,
    offAllListeners,
    cleanup,
    isConnected: socket?.connected || false
  }
}
