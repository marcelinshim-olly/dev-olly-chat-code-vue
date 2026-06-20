<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
    <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <router-link to="/chat" class="text-xl font-bold text-primary-600">devOlly</router-link>
          <div class="flex items-center gap-4">
            <router-link to="/profile" class="text-sm text-gray-600 dark:text-gray-300 hover:text-primary-600">
              {{ authStore.userDisplayName }}
            </router-link>
            <button @click="authStore.logout" class="text-sm text-red-500 hover:text-red-600">Logout</button>
          </div>
        </div>
      </div>
    </header>
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'
const authStore = useAuthStore()
</script>
