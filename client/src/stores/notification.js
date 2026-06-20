import { defineStore } from 'pinia'
import axios from '@/plugins/axios'

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    notifications: [],
    unreadCount: 0,
    loading: false,
  }),

  actions: {
    async fetchNotifications(page = 1) {
      try {
        this.loading = true
        const { data } = await axios.get('/notifications', {
          params: { page, limit: 20 },
        })
        if (page === 1) {
          this.notifications = data.data.notifications
        } else {
          this.notifications.push(...data.data.notifications)
        }
        this.unreadCount = data.data.unreadCount
      } catch (err) {
        console.error('Failed to fetch notifications:', err)
      } finally {
        this.loading = false
      }
    },

    addNotification(notification) {
      this.notifications.unshift(notification)
      this.unreadCount++
    },

    async markAsRead(id) {
      try {
        await axios.patch(`/notifications/${id}/read`)
        const notif = this.notifications.find((n) => n._id === id)
        if (notif) {
          notif.isRead = true
          this.unreadCount = Math.max(0, this.unreadCount - 1)
        }
      } catch (err) {
        console.error('Failed to mark notification as read:', err)
      }
    },

    async markAllAsRead() {
      try {
        await axios.patch('/notifications/read-all')
        this.notifications.forEach((n) => (n.isRead = true))
        this.unreadCount = 0
      } catch (err) {
        console.error('Failed to mark all as read:', err)
      }
    },

    async deleteNotification(id) {
      try {
        await axios.delete(`/notifications/${id}`)
        this.notifications = this.notifications.filter((n) => n._id !== id)
        if (!this.notifications.find((n) => !n.isRead)) {
          this.unreadCount = 0
        }
      } catch (err) {
        console.error('Failed to delete notification:', err)
      }
    },
  },
})
