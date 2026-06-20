<template>
  <div class="px-4 py-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
    <div class="flex items-center gap-2">
      <label class="cursor-pointer p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
        </svg>
        <input type="file" class="hidden" accept="image/*,video/*,.pdf,.doc,.docx" @change="onFileSelect" />
      </label>

      <div class="flex-1 relative">
        <input
          :value="modelValue"
          @input="onInput"
          @keydown.enter.prevent="send"
          type="text"
          placeholder="Type a message..."
          class="w-full px-4 py-2.5 bg-gray-100 dark:bg-gray-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
          :disabled="disabled"
        />
      </div>

      <button @click="send"
        :disabled="!modelValue?.trim() || disabled"
        class="p-2.5 rounded-full bg-primary-500 hover:bg-primary-600 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'send', 'typing', 'attach'])

const onInput = (e) => {
  emit('update:modelValue', e.target.value)
  emit('typing')
}

const send = () => {
  if (props.modelValue?.trim()) {
    emit('send')
  }
}

const onFileSelect = (e) => {
  const file = e.target.files?.[0]
  if (file) {
    emit('attach', file)
  }
  e.target.value = ''
}
</script>
