<template>
  <div>
    <h3 class="text-lg font-semibold dark:text-white mb-4">Search Users</h3>
    <div class="relative mb-4">
      <input
        v-model="query"
        type="text"
        placeholder="Search by name or username..."
        class="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
        @input="handleSearch"
      />
    </div>

    <div v-if="loading" class="flex justify-center py-4">
      <Spinner />
    </div>

    <div v-if="results.length === 0 && query.length >= 2 && !loading" class="text-center py-4 text-gray-400 text-sm">
      No users found
    </div>

    <div class="space-y-1 max-h-64 overflow-y-auto">
      <div v-for="user in results" :key="user._id"
        class="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        @click="$emit('select', user)"
      >
        <Avatar :src="user.profilePicture" :name="user.firstName + ' ' + user.lastName" size="md" />
        <div>
          <p class="font-medium text-sm dark:text-white">{{ user.firstName }} {{ user.lastName }}</p>
          <p class="text-xs text-gray-400">@{{ user.username }}</p>
        </div>
        <div class="ml-auto">
          <span v-if="user.isOnline" class="w-2.5 h-2.5 rounded-full bg-green-500 block"></span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from '@/plugins/axios'
import { debounce } from '@/utils/helpers'
import Avatar from '@/components/common/Avatar.vue'
import Spinner from '@/components/common/Spinner.vue'

defineEmits(['select'])

const query = ref('')
const results = ref([])
const loading = ref(false)

const handleSearch = debounce(async () => {
  if (query.value.length < 2) {
    results.value = []
    return
  }
  loading.value = true
  try {
    const { data } = await axios.get('/users/search', { params: { q: query.value } })
    results.value = data.data.users
  } catch { } finally {
    loading.value = false
  }
}, 300)
</script>
