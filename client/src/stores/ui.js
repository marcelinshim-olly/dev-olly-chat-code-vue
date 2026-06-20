import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
  state: () => ({
    sidebarOpen: true,
    darkMode: localStorage.getItem('darkMode') === 'true',
    searchQuery: '',
    showUserSearch: false,
    showNotificationPanel: false,
  }),

  actions: {
    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen
    },
    toggleDarkMode() {
      this.darkMode = !this.darkMode
      localStorage.setItem('darkMode', this.darkMode)
      if (this.darkMode) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    },
    setSearchQuery(q) {
      this.searchQuery = q
    },
    toggleUserSearch() {
      this.showUserSearch = !this.showUserSearch
    },
    toggleNotificationPanel() {
      this.showNotificationPanel = !this.showNotificationPanel
    },
  },
})
