import { defineStore } from 'pinia'
import axios from '@/plugins/axios'

export const useChatStore = defineStore('chat', {
  state: () => ({
    conversations: [],
    messages: {},
    onlineUsers: new Set(),
    lastSeen: {},
    typingUsers: new Set(),
    loading: false,
    activeConversationId: null,
  }),

  getters: {
    getConversation: (state) => (id) => {
      return state.conversations.find((c) => c._id === id)
    },
    getMessages: (state) => (conversationId) => {
      return state.messages[conversationId] || []
    },
    unreadCount: (state) => {
      return state.conversations.reduce((acc, c) => {
        return acc + (c.unreadCount || 0)
      }, 0)
    },
  },

  actions: {
    async fetchConversations() {
      try {
        const { data } = await axios.get('/conversations')
        this.conversations = data.data.conversations
      } catch (err) {
        console.error('Failed to fetch conversations:', err)
      }
    },

    async fetchMessages(conversationId, page = 1) {
      try {
        this.loading = true
        const { data } = await axios.get(`/conversations/${conversationId}/messages`, {
          params: { page, limit: 50 },
        })
        if (page === 1) {
          this.messages[conversationId] = data.data.messages
        } else {
          this.messages[conversationId] = [
            ...data.data.messages,
            ...(this.messages[conversationId] || []),
          ]
        }
        return data
      } catch (err) {
        console.error('Failed to fetch messages:', err)
      } finally {
        this.loading = false
      }
    },

    addMessage(message) {
      const convId = message.conversation?._id || message.conversation
      if (!this.messages[convId]) {
        this.messages[convId] = []
      }
      const exists = this.messages[convId].find((m) => m._id === message._id)
      if (!exists) {
        this.messages[convId].push(message)
      }
      const convIndex = this.conversations.findIndex((c) => c._id === convId)
      if (convIndex !== -1) {
        this.conversations[convIndex].lastMessage = message
        this.conversations[convIndex].lastMessageAt = new Date()
      }
    },

    updateMessage(messageId, updates) {
      for (const convId in this.messages) {
        const idx = this.messages[convId].findIndex((m) => m._id === messageId)
        if (idx !== -1) {
          this.messages[convId][idx] = { ...this.messages[convId][idx], ...updates }
          break
        }
      }
    },

    removeMessage(messageId, conversationId) {
      if (this.messages[conversationId]) {
        this.messages[conversationId] = this.messages[conversationId].filter(
          (m) => m._id !== messageId
        )
      }
    },

    updateMessageStatus(messageId, status) {
      for (const convId in this.messages) {
        const msg = this.messages[convId].find((m) => m._id === messageId)
        if (msg) {
          msg.status = status
          break
        }
      }
    },

    updateReactions(messageId, reactions) {
      for (const convId in this.messages) {
        const msg = this.messages[convId].find((m) => m._id === messageId)
        if (msg) {
          msg.reactions = reactions
          break
        }
      }
    },

    setTyping(conversationId, userId) {
      this.typingUsers.add(`${conversationId}-${userId}`)
    },

    clearTyping(conversationId, userId) {
      this.typingUsers.delete(`${conversationId}-${userId}`)
    },

    setUserOnline(userId) {
      this.onlineUsers.add(userId)
    },

    setUserOffline(userId, lastSeen) {
      this.onlineUsers.delete(userId)
      if (lastSeen) {
        this.lastSeen[userId] = lastSeen
      }
    },

    setActiveConversation(id) {
      this.activeConversationId = id
    },

    async createConversation(participantId) {
      try {
        const { data } = await axios.post('/conversations', { participantId })
        const exists = this.conversations.find(
          (c) => c._id === data.data.conversation._id
        )
        if (!exists) {
          this.conversations.unshift(data.data.conversation)
        }
        return data.data.conversation
      } catch (err) {
        throw err.response?.data?.message || 'Failed to create conversation'
      }
    },
  },
})
