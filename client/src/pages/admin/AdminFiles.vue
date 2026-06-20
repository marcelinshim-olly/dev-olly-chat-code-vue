<template>
  <div>
    <h1 class="text-2xl font-bold dark:text-white mb-6">File Manager</h1>

    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <th class="text-left px-6 py-3 font-medium text-gray-500">File</th>
            <th class="text-left px-6 py-3 font-medium text-gray-500">Type</th>
            <th class="text-left px-6 py-3 font-medium text-gray-500">Size</th>
            <th class="text-left px-6 py-3 font-medium text-gray-500">Uploaded By</th>
            <th class="text-left px-6 py-3 font-medium text-gray-500">Date</th>
            <th class="text-right px-6 py-3 font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in files" :key="f._id"
            class="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
            <td class="px-6 py-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                  <svg v-if="f.fileType === 'image'" class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <svg v-else class="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div class="min-w-0">
                  <p class="text-sm font-medium dark:text-white truncate max-w-xs">{{ f.originalName }}</p>
                </div>
              </div>
            </td>
            <td class="px-6 py-4">
              <Badge :variant="f.fileType === 'image' ? 'success' : f.fileType === 'video' ? 'info' : 'default'">{{ f.fileType }}</Badge>
            </td>
            <td class="px-6 py-4 text-gray-400 text-xs">{{ formatFileSize(f.size) }}</td>
            <td class="px-6 py-4 text-gray-500 dark:text-gray-400 text-xs">{{ f.uploadedBy?.firstName }} {{ f.uploadedBy?.lastName }}</td>
            <td class="px-6 py-4 text-gray-400 text-xs">{{ formatDate(f.createdAt) }}</td>
            <td class="px-6 py-4 text-right">
              <button @click="handleDelete(f._id)"
                class="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs rounded-lg">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from '@/plugins/axios'
import Badge from '@/components/common/Badge.vue'
import { formatFileSize } from '@/utils/helpers'
import { formatDate } from '@/utils/formatters'
import { useToast } from 'vue-toastification'

const toast = useToast()
const files = ref([])

const fetchFiles = async () => {
  try {
    const { data } = await axios.get('/admin/files')
    files.value = data.data.files
  } catch { }
}

const handleDelete = async (id) => {
  try {
    await axios.delete(`/files/${id}`)
    files.value = files.value.filter((f) => f._id !== id)
    toast.success('File deleted')
  } catch { toast.error('Failed to delete file') }
}

onMounted(fetchFiles)
</script>
