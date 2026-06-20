<template>
  <div class="flex-1 flex flex-col h-full">
    <!-- If no conversation selected -->
    <div v-if="!conversationId" class="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div class="text-center">
        <div class="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
          <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <h2 class="text-xl font-semibold text-gray-600 dark:text-gray-300">devOlly Chat</h2>
        <p class="text-gray-400 dark:text-gray-500 mt-1">Select a conversation or start a new one</p>
      </div>
    </div>

    <!-- Active conversation -->
    <ChatWindow
      v-else
      :key="conversationId"
      :conversationId="conversationId"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import ChatWindow from '@/components/chat/ChatWindow.vue'

const route = useRoute()
const conversationId = computed(() => route.query.conversation)
</script>
