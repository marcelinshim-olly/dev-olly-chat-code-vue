import { io } from 'socket.io-client'
import { useChatStore } from '@/stores/chat'
import { useNotificationStore } from '@/stores/notification'

let socket = null

export const connectSocket = () => {
  const token = localStorage.getItem('accessToken')
  if (!token || socket?.connected) return

  const url = import.meta.env.VITE_SOCKET_URL || ''

  socket = io(url, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 10,
  })

  socket.on('connect', () => {
    console.log('[Socket] Connected')
  })

  socket.on('new-message', (data) => {
    const chatStore = useChatStore()
    chatStore.addMessage(data)
  })

  socket.on('message-edited', (data) => {
    const chatStore = useChatStore()
    chatStore.updateMessage(data.messageId, { content: data.content, isEdited: true, editedAt: data.editedAt })
  })

  socket.on('message-deleted', (data) => {
    const chatStore = useChatStore()
    chatStore.removeMessage(data.messageId, data.conversationId)
  })

  socket.on('message-read', (data) => {
    const chatStore = useChatStore()
    chatStore.updateMessageStatus(data.messageId, 'read')
  })

  socket.on('typing', (data) => {
    const chatStore = useChatStore()
    chatStore.setTyping(data.conversationId, data.userId)
  })

  socket.on('stop-typing', (data) => {
    const chatStore = useChatStore()
    chatStore.clearTyping(data.conversationId, data.userId)
  })

  socket.on('user-online', (data) => {
    const chatStore = useChatStore()
    chatStore.setUserOnline(data.userId)
  })

  socket.on('user-offline', (data) => {
    const chatStore = useChatStore()
    chatStore.setUserOffline(data.userId, data.lastSeen)
  })

  socket.on('new-reaction', (data) => {
    const chatStore = useChatStore()
    chatStore.updateReactions(data.messageId, data.reactions)
  })

  socket.on('new-notification', (data) => {
    const notificationStore = useNotificationStore()
    notificationStore.addNotification(data)
  })

  socket.on('broadcast', (data) => {
    const notificationStore = useNotificationStore()
    notificationStore.addNotification({
      type: 'broadcast',
      title: data.title,
      message: data.message,
    })
  })

  socket.on('disconnect', () => {
    console.log('[Socket] Disconnected')
  })

  socket.on('connect_error', (err) => {
    console.error('[Socket] Connection error:', err.message)
  })

  return socket
}

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

export const getSocket = () => socket
