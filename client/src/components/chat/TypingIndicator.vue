<template>
  <div class="px-4 py-1 flex items-center gap-2 text-xs text-gray-400">
    <div class="flex gap-1">
      <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0ms"></span>
      <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 150ms"></span>
      <span class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 300ms"></span>
    </div>
    <span v-if="name">{{ name }} is typing...</span>
    <span v-else>typing...</span>
  </div>
</template>

<script setup>
defineProps({
  name: { type: String, default: null },
})
</script>
