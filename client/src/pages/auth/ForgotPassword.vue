<template>
  <div>
    <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">Reset password</h2>
    <p class="text-gray-500 dark:text-gray-400 mb-6">Enter your email to receive reset instructions</p>

    <form @submit.prevent="handleReset" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
        <input v-model="email" type="email" required
          class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
          placeholder="you@example.com" />
      </div>

      <p v-if="message" class="text-sm" :class="isError ? 'text-red-500' : 'text-green-500'">{{ message }}</p>

      <button type="submit" :disabled="loading"
        class="w-full py-2.5 px-4 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50">
        {{ loading ? 'Sending...' : 'Send Reset Link' }}
      </button>
    </form>

    <p class="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
      <router-link to="/auth/login" class="text-primary-600 hover:text-primary-500 font-medium">Back to login</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const email = ref('')
const loading = ref(false)
const message = ref('')
const isError = ref(false)

const handleReset = async () => {
  loading.value = true
  message.value = ''
  try {
    // Implement password reset via API
    message.value = 'Reset link sent if email exists'
    isError.value = false
  } catch {
    message.value = 'Failed to send reset email'
    isError.value = true
  } finally {
    loading.value = false
  }
}
</script>
