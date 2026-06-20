<template>
  <div class="max-w-2xl">
    <h1 class="text-2xl font-bold dark:text-white mb-6">Send Broadcast</h1>

    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
      <form @submit.prevent="handleBroadcast" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
          <input v-model="title" type="text" required
            class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
          <textarea v-model="message" rows="5" required
            class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"></textarea>
        </div>

        <p v-if="error" class="text-sm text-red-500">{{ error }}</p>

        <div v-if="result" class="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <p class="text-sm text-green-600 dark:text-green-400">{{ result }}</p>
        </div>

        <button type="submit" :disabled="sending"
          class="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
          {{ sending ? 'Sending...' : 'Broadcast to All Users' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAdminStore } from '@/stores/admin'
import { useToast } from 'vue-toastification'

const adminStore = useAdminStore()
const toast = useToast()

const title = ref('')
const message = ref('')
const sending = ref(false)
const error = ref('')
const result = ref('')

const handleBroadcast = async () => {
  sending.value = true
  error.value = ''
  result.value = ''
  try {
    const res = await adminStore.sendBroadcast({ title: title.value, message: message.value })
    result.value = `Broadcast sent successfully to ${res.data.recipientCount} users`
    title.value = ''
    message.value = ''
    toast.success('Broadcast sent')
  } catch (err) {
    error.value = err
  } finally {
    sending.value = false
  }
}
</script>
