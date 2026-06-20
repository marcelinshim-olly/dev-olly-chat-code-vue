<template>
  <div class="h-16 flex items-center gap-3 px-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
    <Avatar
      :src="user?.profilePicture"
      :name="user?.firstName + ' ' + user?.lastName"
      size="md"
    />
    <div class="flex-1 min-w-0">
      <h2 class="font-semibold text-sm dark:text-white truncate">
        {{ user?.firstName }} {{ user?.lastName }}
      </h2>
      <p class="text-xs" :class="statusColor">
        {{ statusText }}
      </p>
    </div>
    <div class="flex items-center gap-1">
      <button class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import Avatar from '@/components/common/Avatar.vue'
import { formatLastSeen } from '@/utils/formatters'

const props = defineProps({
  user: { type: Object, default: null },
  isOnline: { type: Boolean, default: false },
  lastSeen: { type: String, default: null },
  isTyping: { type: Boolean, default: false },
})

const statusText = computed(() => {
  if (props.isTyping) return 'typing...'
  if (props.isOnline) return 'Online'
  if (props.lastSeen) return formatLastSeen(props.lastSeen)
  return 'Offline'
})

const statusColor = computed(() => {
  if (props.isTyping) return 'text-green-500'
  if (props.isOnline) return 'text-green-500'
  return 'text-gray-400'
})
</script>
