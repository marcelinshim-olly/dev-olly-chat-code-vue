<template>
  <div>
    <h1 class="text-2xl font-bold dark:text-white mb-6">Conversations</h1>
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <th class="text-left px-6 py-3 font-medium text-gray-500">Participants</th>
            <th class="text-left px-6 py-3 font-medium text-gray-500">Last Message</th>
            <th class="text-left px-6 py-3 font-medium text-gray-500">Type</th>
            <th class="text-left px-6 py-3 font-medium text-gray-500">Last Activity</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in adminStore.conversations" :key="c._id"
            class="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
            <td class="px-6 py-4">
              <div class="flex items-center gap-3">
                <div class="flex -space-x-2">
                  <Avatar v-for="p in c.participants?.slice(0, 3)" :key="p._id" :src="p.profilePicture"
                    :name="p.firstName + ' ' + p.lastName" size="sm" />
                </div>
                <span class="text-sm dark:text-white">
                  {{ c.participants?.map(p => p.firstName).join(', ') }}
                </span>
              </div>
            </td>
            <td class="px-6 py-4 text-gray-400 text-xs max-w-xs truncate">
              {{ c.lastMessage?.content || 'No messages' }}
            </td>
            <td class="px-6 py-4">
              <Badge :variant="c.type === 'group' ? 'info' : 'default'">{{ c.type }}</Badge>
            </td>
            <td class="px-6 py-4 text-gray-400 text-xs">{{ formatMessageTime(c.lastMessageAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import Avatar from '@/components/common/Avatar.vue'
import Badge from '@/components/common/Badge.vue'
import { formatMessageTime } from '@/utils/formatters'

const adminStore = useAdminStore()
onMounted(() => adminStore.fetchConversations())
</script>
