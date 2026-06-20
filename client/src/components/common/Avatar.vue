<template>
  <div
    class="relative flex-shrink-0"
    :class="sizeClasses"
  >
    <img
      v-if="src"
      :src="src"
      :alt="name"
      class="rounded-full object-cover w-full h-full"
      @error="onError"
    />
    <div
      v-else
      class="rounded-full bg-primary-500 flex items-center justify-center text-white font-medium w-full h-full"
      :class="textSizeClasses"
    >
      {{ initials }}
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { getInitials } from '@/utils/helpers'

const props = defineProps({
  src: { type: String, default: null },
  name: { type: String, default: '?' },
  size: { type: String, default: 'md' },
})

const imgError = ref(false)
const initials = computed(() => getInitials(...(props.name.split(' '))))

const sizeClasses = computed(() => {
  const sizes = { sm: 'w-8 h-8', md: 'w-10 h-10', lg: 'w-12 h-12', xl: 'w-16 h-16' }
  return sizes[props.size] || sizes.md
})

const textSizeClasses = computed(() => {
  const sizes = { sm: 'text-xs', md: 'text-sm', lg: 'text-base', xl: 'text-xl' }
  return sizes[props.size] || sizes.md
})

const onError = () => { imgError.value = true }
</script>
