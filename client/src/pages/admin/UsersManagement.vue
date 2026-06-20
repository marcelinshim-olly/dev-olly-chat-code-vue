<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold dark:text-white">User Management</h1>
      <div class="flex gap-2">
        <select v-model="filterStatus" @change="fetchUsers"
          class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm dark:text-white">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
          <option value="deactivated">Deactivated</option>
        </select>
        <input v-model="searchQuery" @input="debouncedSearch" placeholder="Search..."
          class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm dark:text-white" />
      </div>
    </div>

    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <th class="text-left px-6 py-3 font-medium text-gray-500 dark:text-gray-400">User</th>
            <th class="text-left px-6 py-3 font-medium text-gray-500 dark:text-gray-400">Email</th>
            <th class="text-left px-6 py-3 font-medium text-gray-500 dark:text-gray-400">Role</th>
            <th class="text-left px-6 py-3 font-medium text-gray-500 dark:text-gray-400">Status</th>
            <th class="text-left px-6 py-3 font-medium text-gray-500 dark:text-gray-400">Joined</th>
            <th class="text-right px-6 py-3 font-medium text-gray-500 dark:text-gray-400">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in adminStore.users" :key="u._id"
            class="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
            <td class="px-6 py-4">
              <div class="flex items-center gap-3">
                <Avatar :src="u.profilePicture" :name="u.firstName + ' ' + u.lastName" size="sm" />
                <div>
                  <p class="font-medium dark:text-white">{{ u.firstName }} {{ u.lastName }}</p>
                  <p class="text-xs text-gray-400">@{{ u.username }}</p>
                </div>
              </div>
            </td>
            <td class="px-6 py-4 text-gray-500 dark:text-gray-400">{{ u.email }}</td>
            <td class="px-6 py-4">
              <Badge :variant="u.role === 'admin' ? 'info' : 'default'">{{ u.role }}</Badge>
            </td>
            <td class="px-6 py-4">
              <Badge :variant="statusVariant(u.status)">{{ u.status }}</Badge>
            </td>
            <td class="px-6 py-4 text-gray-400 text-xs">{{ formatDate(u.createdAt) }}</td>
            <td class="px-6 py-4 text-right">
              <div class="flex items-center justify-end gap-2">
                <button v-if="u.status === 'pending'" @click="changeStatus(u._id, 'active')"
                  class="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs rounded-lg">Approve</button>
                <button v-if="u.status === 'active'" @click="changeStatus(u._id, 'suspended')"
                  class="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-600 text-white text-xs rounded-lg">Suspend</button>
                <button v-if="u.status === 'suspended'" @click="changeStatus(u._id, 'active')"
                  class="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs rounded-lg">Unsuspend</button>
                <button @click="openResetPassword(u)"
                  class="px-3 py-1.5 bg-primary-500 hover:bg-primary-600 text-white text-xs rounded-lg">Reset PW</button>
                <button @click="confirmDelete(u)"
                  class="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs rounded-lg">Delete</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modals -->
    <Modal v-if="showResetModal" @close="showResetModal = false">
      <h3 class="text-lg font-semibold dark:text-white mb-4">Reset Password for {{ resetUser?.firstName }}</h3>
      <input v-model="newPassword" type="password" placeholder="New password"
        class="w-full px-4 py-2.5 border border-gray-300 rounded-lg mb-4 dark:bg-gray-700 dark:text-white dark:border-gray-600" />
      <button @click="handleResetPassword"
        class="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg">Reset</button>
    </Modal>

    <Modal v-if="showDeleteModal" @close="showDeleteModal = false">
      <h3 class="text-lg font-semibold dark:text-white mb-2">Delete User</h3>
      <p class="text-gray-500 mb-4">Are you sure you want to delete {{ deleteUser?.firstName }} {{ deleteUser?.lastName }}?</p>
      <button @click="handleDelete"
        class="w-full py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-lg">Delete</button>
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import Avatar from '@/components/common/Avatar.vue'
import Badge from '@/components/common/Badge.vue'
import Modal from '@/components/common/Modal.vue'
import { formatDate } from '@/utils/formatters'
import { debounce } from '@/utils/helpers'
import { useToast } from 'vue-toastification'

const adminStore = useAdminStore()
const toast = useToast()

const filterStatus = ref('')
const searchQuery = ref('')
const showResetModal = ref(false)
const showDeleteModal = ref(false)
const resetUser = ref(null)
const deleteUser = ref(null)
const newPassword = ref('')

const debouncedSearch = debounce(fetchUsers, 300)

const statusVariant = (s) => {
  const map = { active: 'success', pending: 'pending', suspended: 'warning', deactivated: 'danger' }
  return map[s] || 'default'
}

const fetchUsers = () => {
  adminStore.fetchUsers({ status: filterStatus.value || undefined, search: searchQuery.value || undefined })
}

const changeStatus = async (id, status) => {
  try {
    await adminStore.updateUserStatus(id, status)
    toast.success(`User ${status}`)
  } catch (err) { toast.error(err) }
}

const openResetPassword = (u) => { resetUser.value = u; newPassword.value = ''; showResetModal.value = true }
const handleResetPassword = async () => {
  try {
    await adminStore.resetUserPassword(resetUser.value._id, newPassword.value)
    toast.success('Password reset')
    showResetModal.value = false
  } catch (err) { toast.error(err) }
}

const confirmDelete = (u) => { deleteUser.value = u; showDeleteModal.value = true }
const handleDelete = async () => {
  try {
    await adminStore.deleteUser(deleteUser.value._id)
    toast.success('User deleted')
    showDeleteModal.value = false
  } catch (err) { toast.error(err) }
}

onMounted(fetchUsers)
</script>
