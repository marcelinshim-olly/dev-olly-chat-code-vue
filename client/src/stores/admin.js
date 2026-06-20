import { defineStore } from 'pinia'
import axios from '@/plugins/axios'

export const useAdminStore = defineStore('admin', {
  state: () => ({
    stats: null,
    users: [],
    usersPagination: null,
    conversations: [],
    files: [],
    loading: false,
  }),

  actions: {
    async fetchStats() {
      try {
        const { data } = await axios.get('/admin/stats')
        this.stats = data.data
      } catch (err) {
        console.error('Failed to fetch stats:', err)
      }
    },

    async fetchUsers(params = {}) {
      try {
        this.loading = true
        const { data } = await axios.get('/admin/users', { params })
        this.users = data.data.users
        this.usersPagination = data.pagination
      } catch (err) {
        console.error('Failed to fetch users:', err)
      } finally {
        this.loading = false
      }
    },

    async updateUserStatus(userId, status) {
      try {
        await axios.patch(`/users/${userId}/status`, { status })
        const user = this.users.find((u) => u._id === userId)
        if (user) user.status = status
      } catch (err) {
        throw err.response?.data?.message || 'Failed to update status'
      }
    },

    async deleteUser(userId) {
      try {
        await axios.delete(`/users/${userId}`)
        this.users = this.users.filter((u) => u._id !== userId)
      } catch (err) {
        throw err.response?.data?.message || 'Failed to delete user'
      }
    },

    async sendBroadcast(data) {
      try {
        const res = await axios.post('/admin/broadcast', data)
        return res.data
      } catch (err) {
        throw err.response?.data?.message || 'Failed to send broadcast'
      }
    },

    async fetchConversations(params = {}) {
      try {
        const { data } = await axios.get('/admin/conversations', { params })
        this.conversations = data.data.conversations
      } catch (err) {
        console.error('Failed to fetch conversations:', err)
      }
    },

    async resetUserPassword(userId, password) {
      try {
        await axios.post(`/admin/users/${userId}/reset-password`, { password })
      } catch (err) {
        throw err.response?.data?.message || 'Failed to reset password'
      }
    },
  },
})
