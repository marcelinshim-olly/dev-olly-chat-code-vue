<template>
  <div>
    <div v-if="!conversations || conversations.length === 0" class="text-center py-8 text-gray-400 text-sm">
      No conversations yet
    </div>
    <div v-for="conv in conversations" :key="conv._id"
      class="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      :class="{ 'bg-gray-100 dark:bg-gray-700': conv._id === activeId }"
      @click="$emit('select', conv)"
    >
      <Avatar
        :src="otherParticipant(conv)?.profilePicture"
        :name="otherParticipant(conv)?.firstName + ' ' + otherParticipant(conv)?.lastName"
        size="md"
      />
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between">
          <h3 class="font-medium text-sm dark:text-white truncate">
            {{ otherParticipant(conv)?.firstName }} {{ otherParticipant(conv)?.lastName }}
          </h3>
          <span v-if="conv.lastMessage" class="text-xs text-gray-400 flex-shrink-0">
            {{ formatMessageTime(conv.lastMessageAt) }}
          </span>
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
          {{ conv.lastMessage?.content || (conv.lastMessage?.messageType === 'image' ? '📷 Photo' : conv.lastMessage?.messageType === 'video' ? '🎥 Video' : 'No messages yet') }}
        </p>
      </div>
      <!-- Online indicator -->
      <div v-if="chatStore.onlineUsers.has(otherParticipant(conv)?._id)"
        class="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0">
      </div>
    </div>
  </div>
</template>

<script setup>
import { useChatStore } from '@/stores/chat'
import { useAuthStore } from '@/stores/auth'
import Avatar from '@/components/common/Avatar.vue'
import { formatMessageTime } from '@/utils/formatters'

defineProps({
  conversations: { type: Array, default: () => [] },
  activeId: { type: String, default: null },
})

defineEmits(['select'])

const chatStore = useChatStore()
const authStore = useAuthStore()

const otherParticipant = (conv) => {
  if (!conv?.participants) return {}
  return conv.participants.find((p) => p._id !== authStore.userId) || conv.participants[0]
}
</script>
