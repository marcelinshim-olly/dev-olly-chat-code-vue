<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
    <div class="text-center">
      <h1 class="text-6xl font-bold text-gray-300 dark:text-gray-600">404</h1>
      <h2 class="text-xl font-semibold text-gray-600 dark:text-gray-300 mt-4">Page Not Found</h2>
      <p class="text-gray-400 dark:text-gray-500 mt-2">The page you're looking for doesn't exist.</p>
      <router-link to="/chat"
        class="inline-block mt-6 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-colors">
        Back to Chat
      </router-link>
    </div>
  </div>
</template>
