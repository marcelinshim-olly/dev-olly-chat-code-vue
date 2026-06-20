<template>
  <div class="h-screen flex overflow-hidden bg-white dark:bg-gray-900">
    <!-- Sidebar -->
    <aside
      class="flex-shrink-0 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex flex-col"
      :class="uiStore.sidebarOpen ? 'w-80' : 'w-0 md:w-16'"
    >
      <!-- Sidebar Header -->
      <div class="h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-700">
        <div v-if="uiStore.sidebarOpen" class="flex items-center gap-3">
          <router-link to="/profile">
            <Avatar :src="authStore.user?.profilePicture" :name="authStore.userDisplayName" size="sm" />
          </router-link>
          <div>
            <p class="font-semibold text-sm dark:text-white">{{ authStore.userDisplayName }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              {{ authStore.isAdmin ? 'Administrator' : 'Online' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button @click="uiStore.toggleUserSearch" class="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500"
            :title="'Search users'">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
          <button @click="uiStore.toggleSidebar" class="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500"
            :title="'Toggle sidebar'">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>
          <button @click="authStore.logout" class="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500"
            title="Logout">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Search -->
      <div v-if="uiStore.sidebarOpen" class="px-4 py-3">
        <div class="relative">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search or start new chat"
            class="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
            @input="handleSearch"
          />
          <svg class="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      <!-- Conversations List -->
      <div class="flex-1 overflow-y-auto scrollbar-thin">
        <ConversationList
          :conversations="chatStore.conversations"
          :activeId="chatStore.activeConversationId"
          @select="selectConversation"
        />
      </div>

      <!-- Bottom nav -->
      <div class="border-t border-gray-200 dark:border-gray-700 p-2 flex items-center justify-around">
        <router-link to="/chat" class="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500"
          :class="{ 'text-primary-600': $route.path === '/chat' }">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </router-link>
        <button @click="uiStore.toggleNotificationPanel" class="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 relative">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span v-if="notifStore.unreadCount > 0" class="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
            {{ notifStore.unreadCount > 9 ? '9+' : notifStore.unreadCount }}
          </span>
        </button>
        <router-link v-if="authStore.isAdmin" to="/admin/dashboard" class="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </router-link>
      </div>
    </aside>

    <!-- Main Chat Area -->
    <main class="flex-1 flex flex-col overflow-hidden">
      <router-view />
    </main>

    <!-- User Search Modal -->
    <Modal v-if="uiStore.showUserSearch" @close="uiStore.toggleUserSearch()">
      <UserSearch @select="handleUserSelect" />
    </Modal>

    <!-- Notification Panel -->
    <Modal v-if="uiStore.showNotificationPanel" @close="uiStore.toggleNotificationPanel()">
      <NotificationPanel />
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useChatStore } from '@/stores/chat'
import { useNotificationStore } from '@/stores/notification'
import { useUiStore } from '@/stores/ui'
import { debounce } from '@/utils/helpers'
import axios from '@/plugins/axios'
import Avatar from '@/components/common/Avatar.vue'
import Modal from '@/components/common/Modal.vue'
import ConversationList from '@/pages/chat/ConversationList.vue'
import UserSearch from '@/components/chat/UserSearch.vue'
import NotificationPanel from '@/components/chat/NotificationPanel.vue'

const router = useRouter()
const authStore = useAuthStore()
const chatStore = useChatStore()
const notifStore = useNotificationStore()
const uiStore = useUiStore()

const searchQuery = ref('')
const searchResults = ref([])

const handleSearch = debounce(async () => {
  if (searchQuery.value.length < 2) {
    searchResults.value = []
    return
  }
  try {
    const { data } = await axios.get('/users/search', { params: { q: searchQuery.value } })
    searchResults.value = data.data.users
  } catch { }
}, 300)

const selectConversation = (conversation) => {
  chatStore.setActiveConversation(conversation._id)
  router.push(`/chat?conversation=${conversation._id}`)
}

const handleUserSelect = async (user) => {
  try {
    const conversation = await chatStore.createConversation(user._id)
    chatStore.setActiveConversation(conversation._id)
    router.push(`/chat?conversation=${conversation._id}`)
    uiStore.toggleUserSearch()
  } catch (err) {
    console.error(err)
  }
}

onMounted(() => {
  chatStore.fetchConversations()
  notifStore.fetchNotifications()
})
</script>
