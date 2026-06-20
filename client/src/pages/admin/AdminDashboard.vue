<template>
  <div>
    <h1 class="text-2xl font-bold dark:text-white mb-6">Dashboard</h1>

    <div v-if="!adminStore.stats" class="flex justify-center py-12">
      <Spinner size="lg" />
    </div>

    <template v-else>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Total Users</p>
              <p class="text-3xl font-bold dark:text-white mt-1">{{ stats.totalUsers }}</p>
            </div>
            <div class="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          </div>
          <p class="text-xs text-gray-400 mt-2">{{ stats.onlineUsers }} online now</p>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Active Users</p>
              <p class="text-3xl font-bold text-green-600 mt-1">{{ stats.activeUsers }}</p>
            </div>
            <div class="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p class="text-xs text-gray-400 mt-2">{{ stats.pendingUsers }} pending approval</p>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Total Messages</p>
              <p class="text-3xl font-bold dark:text-white mt-1">{{ formatNumber(stats.totalMessages) }}</p>
            </div>
            <div class="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
              <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
          </div>
          <p class="text-xs text-gray-400 mt-2">{{ formatNumber(stats.recentMessages) }} in last 24h</p>
        </div>

        <div class="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">Conversations</p>
              <p class="text-3xl font-bold dark:text-white mt-1">{{ stats.totalConversations }}</p>
            </div>
            <div class="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center">
              <svg class="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <p class="text-xs text-gray-400 mt-2">{{ stats.totalFiles }} files uploaded</p>
        </div>
      </div>

      <!-- Pending Users -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 mb-6">
        <h2 class="font-semibold dark:text-white mb-4">Pending Approvals</h2>
        <div v-if="pendingUsers.length === 0" class="text-center py-4 text-gray-400 text-sm">
          No pending approvals
        </div>
        <div v-for="u in pendingUsers" :key="u._id"
          class="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
          <div class="flex items-center gap-3">
            <Avatar :src="u.profilePicture" :name="u.firstName + ' ' + u.lastName" size="sm" />
            <div>
              <p class="text-sm font-medium dark:text-white">{{ u.firstName }} {{ u.lastName }}</p>
              <p class="text-xs text-gray-400">{{ u.email }} · {{ u.createdAt ? formatDate(u.createdAt) : '' }}</p>
            </div>
          </div>
          <div class="flex gap-2">
            <button @click="activateUser(u._id)"
              class="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs rounded-lg transition-colors">
              Accept
            </button>
            <button @click="rejectUser(u._id)"
              class="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs rounded-lg transition-colors">
              Reject
            </button>
          </div>
        </div>
      </div>

      <!-- Recent Stats -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h2 class="font-semibold dark:text-white mb-2">Recent Registrations</h2>
          <p class="text-3xl font-bold text-primary-600">{{ stats.recentRegistrations }}</p>
          <p class="text-xs text-gray-400 mt-1">in the last 7 days</p>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h2 class="font-semibold dark:text-white mb-2">Files Stored</h2>
          <p class="text-3xl font-bold text-primary-600">{{ stats.totalFiles }}</p>
          <p class="text-xs text-gray-400 mt-1">total files uploaded</p>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import Avatar from '@/components/common/Avatar.vue'
import Spinner from '@/components/common/Spinner.vue'
import { formatDate } from '@/utils/formatters'
import { useToast } from 'vue-toastification'

const adminStore = useAdminStore()
const toast = useToast()

const stats = computed(() => adminStore.stats || {})
const pendingUsers = computed(() => adminStore.users.filter((u) => u.status === 'pending'))

const formatNumber = (n) => {
  if (!n) return 0
  return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : n
}

const activateUser = async (id) => {
  try {
    await adminStore.updateUserStatus(id, 'active')
    toast.success('User activated')
  } catch (err) {
    toast.error(err)
  }
}

const rejectUser = async (id) => {
  try {
    await adminStore.updateUserStatus(id, 'deactivated')
    toast.success('User rejected')
  } catch (err) {
    toast.error(err)
  }
}

onMounted(() => {
  adminStore.fetchStats()
  adminStore.fetchUsers({ status: 'pending' })
})
</script>
