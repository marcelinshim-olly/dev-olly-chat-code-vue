<template>
  <div class="max-w-2xl mx-auto">
    <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-8">
      <div class="flex flex-col items-center text-center mb-8">
        <div class="relative group">
          <Avatar :src="authStore.user?.profilePicture" :name="authStore.userDisplayName" size="xl" />
          <label
            class="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
          >
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <input type="file" class="hidden" accept="image/*" @change="handleUpload" />
          </label>
        </div>
        <h2 class="text-xl font-bold dark:text-white mt-4">{{ authStore.userDisplayName }}</h2>
        <p class="text-gray-500 dark:text-gray-400">@{{ authStore.user?.username }}</p>
        <p class="text-sm text-gray-400 dark:text-gray-500 mt-1">{{ authStore.user?.email }}</p>
      </div>

      <div class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">First Name</label>
            <p class="text-sm dark:text-white">{{ authStore.user?.firstName }}</p>
          </div>
          <div>
            <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Last Name</label>
            <p class="text-sm dark:text-white">{{ authStore.user?.lastName }}</p>
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Bio</label>
          <p class="text-sm dark:text-white">{{ authStore.user?.bio || 'No bio' }}</p>
        </div>
        <div>
          <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Phone</label>
          <p class="text-sm dark:text-white">{{ authStore.user?.phone || 'Not set' }}</p>
        </div>
        <div>
          <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Role</label>
          <Badge :variant="authStore.isAdmin ? 'info' : 'default'">
            {{ authStore.user?.role }}
          </Badge>
        </div>
        <div>
          <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Member Since</label>
          <p class="text-sm dark:text-white">{{ formatDate(authStore.user?.createdAt) }}</p>
        </div>
      </div>

      <router-link to="/profile/settings"
        class="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
        Edit Profile
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'
import axios from '@/plugins/axios'
import Avatar from '@/components/common/Avatar.vue'
import Badge from '@/components/common/Badge.vue'
import { formatDate } from '@/utils/formatters'
import { useToast } from 'vue-toastification'

const authStore = useAuthStore()
const toast = useToast()

const handleUpload = async (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  const formData = new FormData()
  formData.append('profilePicture', file)
  try {
    const { data } = await axios.post(`/users/${authStore.userId}/profile-picture`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    authStore.user.profilePicture = data.data.profilePicture
    toast.success('Profile picture updated')
  } catch {
    toast.error('Failed to upload picture')
  }
}
</script>
