<template>
  <div class="flex" :class="isOwn ? 'justify-end' : 'justify-start'">
    <div
      class="max-w-[70%] rounded-2xl px-4 py-2 shadow-sm"
      :class="isOwn ? 'bg-primary-500 text-white rounded-br-sm' : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-sm'"
    >
      <!-- Reply preview -->
      <div v-if="message.replyTo" class="text-xs mb-1 opacity-70 p-1.5 rounded bg-black/10">
        <p class="font-medium">{{ message.replyTo.sender?.firstName }}</p>
        <p class="truncate">{{ message.replyTo.content }}</p>
      </div>

      <!-- Content -->
      <p v-if="message.messageType === 'text' && message.content" class="text-sm whitespace-pre-wrap break-words">
        {{ message.content }}
      </p>

      <!-- Image -->
      <div v-if="message.messageType === 'image' || message.file?.fileType === 'image'" class="mt-1">
        <img :src="message.file?.url" alt="Image" class="max-w-full rounded-lg cursor-pointer" @click="previewImage = message.file?.url" />
      </div>

      <!-- Video -->
      <div v-if="message.messageType === 'video' || message.file?.fileType === 'video'" class="mt-1">
        <video :src="message.file?.url" controls class="max-w-full rounded-lg max-h-64"></video>
      </div>

      <!-- File -->
      <div v-if="message.messageType === 'file' || message.file?.fileType === 'document'" class="mt-1 flex items-center gap-2 p-2 rounded-lg bg-black/5">
        <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
        <div class="min-w-0">
          <p class="text-xs font-medium truncate">{{ message.file?.originalName || message.content }}</p>
          <p class="text-xs opacity-70">{{ formatFileSize(message.file?.size) }}</p>
        </div>
      </div>

      <!-- Edited indicator -->
      <span v-if="message.isEdited" class="text-xs opacity-60 ml-1">(edited)</span>

      <!-- Time & Status -->
      <div class="flex items-center justify-end gap-1 mt-1">
        <span class="text-xs opacity-70">{{ formatMessageTime(message.createdAt) }}</span>
        <span v-if="isOwn">
          <svg v-if="message.status === 'sent'" class="w-3.5 h-3.5" viewBox="0 0 16 11" fill="currentColor">
            <path d="M11.071.653a.457.457 0 00-.304-.102.493.493 0 00-.381.178l-6.19 7.636-2.011-2.095A.463.463 0 002.045 6a.488.488 0 00-.353.157l-.64.685a.463.463 0 00-.003.642l3.228 3.359a.5.5 0 00.369.158.465.465 0 00.358-.183L12.15 1.68a.5.5 0 00.148-.347.47.47 0 00-.179-.352L11.07.653z"/>
          </svg>
          <svg v-else-if="message.status === 'delivered'" class="w-4 h-4" viewBox="0 0 16 11" fill="currentColor">
            <path d="M11.071.653a.457.457 0 00-.304-.102.493.493 0 00-.381.178l-6.19 7.636-2.011-2.095A.463.463 0 002.045 6a.488.488 0 00-.353.157l-.64.685a.463.463 0 00-.003.642l3.228 3.359a.5.5 0 00.369.158.465.465 0 00.358-.183L12.15 1.68a.5.5 0 00.148-.347.47.47 0 00-.179-.352L11.07.653z"/>
            <path d="M15.071.653a.457.457 0 00-.304-.102.493.493 0 00-.381.178l-6.19 7.636-1.076-1.122.788-.972 5.075-6.26a.5.5 0 00.148-.347.47.47 0 00-.179-.352L15.07.653z"/>
          </svg>
          <svg v-else-if="message.status === 'read'" class="w-4 h-4 text-blue-400" viewBox="0 0 16 11" fill="currentColor">
            <path d="M11.071.653a.457.457 0 00-.304-.102.493.493 0 00-.381.178l-6.19 7.636-2.011-2.095A.463.463 0 002.045 6a.488.488 0 00-.353.157l-.64.685a.463.463 0 00-.003.642l3.228 3.359a.5.5 0 00.369.158.465.465 0 00.358-.183L12.15 1.68a.5.5 0 00.148-.347.47.47 0 00-.179-.352L11.07.653z"/>
            <path d="M15.071.653a.457.457 0 00-.304-.102.493.493 0 00-.381.178l-6.19 7.636-1.076-1.122.788-.972 5.075-6.26a.5.5 0 00.148-.347.47.47 0 00-.179-.352L15.07.653z"/>
          </svg>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { formatMessageTime } from '@/utils/formatters'
import { formatFileSize } from '@/utils/helpers'

defineProps({
  message: { type: Object, required: true },
  isOwn: { type: Boolean, default: false },
  showSender: { type: Boolean, default: true },
})

defineEmits(['react', 'edit', 'delete'])
</script>
