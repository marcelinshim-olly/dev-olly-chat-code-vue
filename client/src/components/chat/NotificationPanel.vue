<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold dark:text-white">Notifications</h3>
      <button v-if="notifStore.unreadCount > 0" @click="notifStore.markAllAsRead()"
        class="text-xs text-primary-600 hover:text-primary-500">
        Mark all as read
      </button>
    </div>

    <div v-if="notifStore.notifications.length === 0" class="text-center py-8 text-gray-400 text-sm">
      No notifications
    </div>

    <div class="space-y-2 max-h-96 overflow-y-auto">
      <div v-for="n in notifStore.notifications" :key="n._id"
        class="p-3 rounded-lg cursor-pointer transition-colors"
        :class="n.isRead ? 'hover:bg-gray-50 dark:hover:bg-gray-700' : 'bg-primary-50 dark:bg-primary-900/20 hover:bg-primary-100 dark:hover:bg-primary-900/30'"
        @click="notifStore.markAsRead(n._id)"
      >
        <div class="flex items-start gap-3">
          <div class="flex-shrink-0 mt-1">
            <div v-if="n.type === 'new_user_registered'" class="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
              <svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <div v-else class="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
              <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium dark:text-white">{{ n.title }}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{{ n.message }}</p>
            <p class="text-xs text-gray-400 mt-1">{{ formatMessageTime(n.createdAt) }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useNotificationStore } from '@/stores/notification'
import { formatMessageTime } from '@/utils/formatters'

const notifStore = useNotificationStore()

onMounted(() => {
  if (notifStore.notifications.length === 0) {
    notifStore.fetchNotifications()
  }
})
</script>
