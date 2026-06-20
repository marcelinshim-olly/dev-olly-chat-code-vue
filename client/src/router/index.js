import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    redirect: '/chat',
  },
  {
    path: '/auth',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: 'login',
        name: 'Login',
        component: () => import('@/pages/auth/Login.vue'),
        meta: { guest: true },
      },
      {
        path: 'register',
        name: 'Register',
        component: () => import('@/pages/auth/Register.vue'),
        meta: { guest: true },
      },
      {
        path: 'forgot-password',
        name: 'ForgotPassword',
        component: () => import('@/pages/auth/ForgotPassword.vue'),
        meta: { guest: true },
      },
    ],
  },
  {
    path: '/chat',
    component: () => import('@/layouts/ChatLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Chat',
        component: () => import('@/pages/chat/ChatView.vue'),
        props: true,
      },
    ],
  },
  {
    path: '/profile',
    component: () => import('@/layouts/DefaultLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Profile',
        component: () => import('@/pages/profile/Profile.vue'),
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/pages/profile/Settings.vue'),
      },
    ],
  },
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard',
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/pages/admin/AdminDashboard.vue'),
      },
      {
        path: 'users',
        name: 'AdminUsers',
        component: () => import('@/pages/admin/UsersManagement.vue'),
      },
      {
        path: 'conversations',
        name: 'AdminConversations',
        component: () => import('@/pages/admin/AdminConversations.vue'),
      },
      {
        path: 'broadcast',
        name: 'AdminBroadcast',
        component: () => import('@/pages/admin/Broadcast.vue'),
      },
      {
        path: 'files',
        name: 'AdminFiles',
        component: () => import('@/pages/admin/AdminFiles.vue'),
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/pages/NotFound.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else if (to.meta.guest && authStore.isAuthenticated) {
    next(authStore.isAdmin ? '/admin/dashboard' : '/chat')
  } else if (to.meta.requiresAdmin && !authStore.isAdmin) {
    next('/chat')
  } else {
    next()
  }
})

export default router
