<template>
  <div>
    <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">Create account</h2>
    <p class="text-gray-500 dark:text-gray-400 mb-6">Join devOlly today</p>

    <form @submit.prevent="handleRegister" class="space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">First Name</label>
          <input v-model="firstName" type="text" required
            class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Name</label>
          <input v-model="lastName" type="text" required
            class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500" />
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
        <input v-model="username" type="text" required
          class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
          placeholder="johndoe" />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
        <input v-model="email" type="email" required
          class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
          placeholder="you@example.com" />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
        <input v-model="password" type="password" required
          class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
          placeholder="Min. 8 chars, uppercase + lowercase + number" />
        <p class="text-xs text-gray-400 mt-1">At least 8 characters with uppercase, lowercase, and a number</p>
      </div>

      <div v-if="fieldErrors.length > 0" class="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
        <p class="text-xs font-medium text-red-600 dark:text-red-400 mb-1">Please fix the following:</p>
        <ul class="list-disc list-inside space-y-0.5">
          <li v-for="(msg, i) in fieldErrors" :key="i" class="text-xs text-red-500">{{ msg }}</li>
        </ul>
      </div>
      <p v-if="error && fieldErrors.length === 0" class="text-sm text-red-500">{{ error }}</p>
      <p v-if="success" class="text-sm text-green-500">{{ success }}</p>

      <button type="submit" :disabled="loading"
        class="w-full py-2.5 px-4 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50">
        <Spinner v-if="loading" size="sm" color="text-white" class="inline mr-2" />
        {{ loading ? 'Creating account...' : 'Create Account' }}
      </button>
    </form>

    <p class="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
      Already have an account?
      <router-link to="/auth/login" class="text-primary-600 hover:text-primary-500 font-medium">Sign in</router-link>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import Spinner from '@/components/common/Spinner.vue'

const authStore = useAuthStore()
const username = ref('')
const email = ref('')
const password = ref('')
const firstName = ref('')
const lastName = ref('')
const loading = ref(false)
const error = ref('')
const success = ref('')
const fieldErrors = ref([])

const handleRegister = async () => {
  loading.value = true
  error.value = ''
  success.value = ''
  fieldErrors.value = []
  try {
    const res = await authStore.register({
      username: username.value,
      email: email.value,
      password: password.value,
      firstName: firstName.value,
      lastName: lastName.value,
    })
    success.value = res.message || 'Account created! Awaiting admin approval.'
  } catch (err) {
    const details = err.response?.data?.details
    if (details && details.length > 0) {
      fieldErrors.value = details.map((d) => d.message || d.msg)
    } else {
      error.value = err.response?.data?.message || 'Registration failed'
    }
  } finally {
    loading.value = false
  }
}
</script>
