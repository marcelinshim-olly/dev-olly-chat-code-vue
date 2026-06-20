<template>
  <div class="flex flex-col h-full bg-gray-50 dark:bg-gray-900">
    <ChatHeader
      :user="recipient"
      :isOnline="isOnline"
      :lastSeen="lastSeen"
      :isTyping="isTyping"
    />

    <div ref="messagesContainer" class="flex-1 overflow-y-auto px-4 py-2 space-y-1 scrollbar-thin"
      @scroll="handleScroll">
      <div v-if="loading" class="flex justify-center py-4">
        <Spinner />
      </div>

      <div v-for="msg in messages" :key="msg._id">
        <ChatBubble
          v-if="!msg.isDeleted"
          :message="msg"
          :isOwn="msg.sender?._id === authStore.userId"
          :showSender="false"
          @react="handleReaction"
          @edit="handleEdit"
          @delete="handleDelete"
        />
      </div>

      <div ref="bottomRef" />
    </div>

    <TypingIndicator v-if="isTyping" :name="recipient?.firstName" />

    <ChatInput
      v-model="messageText"
      :disabled="sending"
      @send="sendMessage"
      @typing="handleTyping"
      @attach="handleFileAttach"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useAuthStore } from '@/stores/auth'
import { getSocket } from '@/plugins/socket'
import axios from '@/plugins/axios'
import ChatHeader from './ChatHeader.vue'
import ChatBubble from './ChatBubble.vue'
import ChatInput from './ChatInput.vue'
import TypingIndicator from './TypingIndicator.vue'
import Spinner from '@/components/common/Spinner.vue'

const props = defineProps({
  conversationId: { type: String, required: true },
})

const chatStore = useChatStore()
const authStore = useAuthStore()

const messagesContainer = ref(null)
const bottomRef = ref(null)
const messageText = ref('')
const loading = ref(false)
const sending = ref(false)
const typingTimeout = ref(null)

const conversation = computed(() => chatStore.getConversation(props.conversationId))
const messages = computed(() => chatStore.getMessages(props.conversationId))
const recipient = computed(() => {
  if (!conversation.value?.participants) return null
  return conversation.value.participants.find((p) => p._id !== authStore.userId)
})
const isOnline = computed(() => chatStore.onlineUsers.has(recipient.value?._id))
const lastSeen = computed(() => chatStore.lastSeen[recipient.value?._id])
const isTyping = computed(() => chatStore.typingUsers.has(
  `${props.conversationId}-${recipient.value?._id}`
))

const loadMessages = async () => {
  if (!props.conversationId) return
  loading.value = true
  try {
    await chatStore.fetchMessages(props.conversationId)
    await nextTick()
    scrollToBottom()
  } finally {
    loading.value = false
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    bottomRef.value?.scrollIntoView({ behavior: 'smooth' })
  })
}

const handleScroll = () => {
  const el = messagesContainer.value
  if (el && el.scrollTop === 0 && !loading.value) {
    chatStore.fetchMessages(props.conversationId, 2)
  }
}

const sendMessage = async () => {
  if (!messageText.value.trim() || sending.value) return
  sending.value = true
  const socket = getSocket()
  if (socket) {
    socket.emit('send-message', {
      conversationId: props.conversationId,
      content: messageText.value.trim(),
      messageType: 'text',
    })
  }
  messageText.value = ''
  sending.value = false
  scrollToBottom()
}

const handleTyping = () => {
  const socket = getSocket()
  socket?.emit('typing-start', { conversationId: props.conversationId })
  clearTimeout(typingTimeout.value)
  typingTimeout.value = setTimeout(() => {
    socket?.emit('typing-stop', { conversationId: props.conversationId })
  }, 2000)
}

const handleFileAttach = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  try {
    const { data } = await axios.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    const socket = getSocket()
    socket?.emit('send-message', {
      conversationId: props.conversationId,
      content: file.name,
      messageType: data.data.fileType,
      file: data.data,
    })
  } catch (err) {
    console.error('Upload failed:', err)
  }
}

const handleReaction = ({ messageId, emoji }) => {
  getSocket()?.emit('add-reaction', { messageId, emoji })
}

const handleEdit = ({ messageId, content }) => {
  getSocket()?.emit('edit-message', { messageId, content })
}

const handleDelete = ({ messageId, forEveryone }) => {
  getSocket()?.emit('delete-message', { messageId, forEveryone })
}

watch(() => props.conversationId, (newId) => {
  if (newId) {
    const socket = getSocket()
    socket?.emit('join-conversation', { conversationId: newId })
    loadMessages()
  }
})

onMounted(() => {
  if (props.conversationId) {
    const socket = getSocket()
    socket?.emit('join-conversation', { conversationId: props.conversationId })
    loadMessages()
  }
})

onUnmounted(() => {
  if (props.conversationId) {
    const socket = getSocket()
    socket?.emit('leave-conversation', { conversationId: props.conversationId })
    clearTimeout(typingTimeout.value)
  }
})
</script>
