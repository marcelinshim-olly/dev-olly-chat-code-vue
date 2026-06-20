<template>
  <router-view />
</template>

<script setup>
import { onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { connectSocket, disconnectSocket } from '@/plugins/socket'

const authStore = useAuthStore()

watch(() => authStore.isAuthenticated, (val) => {
  if (val) {
    connectSocket()
  } else {
    disconnectSocket()
  }
})

onMounted(() => {
  if (authStore.isAuthenticated) {
    connectSocket()
  }
})
</script>
