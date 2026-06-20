import { defineStore } from 'pinia'
import axios from '@/plugins/axios'
import router from '@/router'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    accessToken: localStorage.getItem('accessToken') || null,
    refreshToken: localStorage.getItem('refreshToken') || null,
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.accessToken,
    isAdmin: (state) => state.user?.role === 'admin',
    userId: (state) => state.user?._id,
    userDisplayName: (state) => {
      if (!state.user) return ''
      return `${state.user.firstName} ${state.user.lastName}`
    },
  },

  actions: {
    async login(credentials) {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.post('/auth/login', credentials)
        this.setTokens(data.data.accessToken, data.data.refreshToken)
        this.user = data.data.user
        axios.defaults.headers.common['Authorization'] = `Bearer ${data.data.accessToken}`
        router.push(this.isAdmin ? '/admin/dashboard' : '/chat')
      } catch (err) {
        this.error = err.response?.data?.message || 'Login failed'
        throw err
      } finally {
        this.loading = false
      }
    },

    async register(userData) {
      this.loading = true
      this.error = null
      try {
        const { data } = await axios.post('/auth/register', userData)
        return data
      } catch (err) {
        this.error = err.response?.data?.message || 'Registration failed'
        throw err
      } finally {
        this.loading = false
      }
    },

    async fetchUser() {
      if (!this.accessToken) return
      try {
        const { data } = await axios.get('/auth/me')
        this.user = data.data.user
      } catch {
        this.logout()
      }
    },

    async refreshAccessToken() {
      try {
        const { data } = await axios.post('/auth/refresh', {
          refreshToken: this.refreshToken,
        })
        this.setTokens(data.data.accessToken, data.data.refreshToken)
        return data.data.accessToken
      } catch {
        this.logout()
        return null
      }
    },

    setTokens(accessToken, refreshToken) {
      this.accessToken = accessToken
      this.refreshToken = refreshToken
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)
    },

    logout() {
      this.user = null
      this.accessToken = null
      this.refreshToken = null
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      delete axios.defaults.headers.common['Authorization']
      router.push('/auth/login')
    },
  },
})
