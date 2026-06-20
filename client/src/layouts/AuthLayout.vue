<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800 px-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <h1 class="text-4xl font-bold text-primary-600 dark:text-primary-400">devOlly</h1>
        <p class="text-gray-500 dark:text-gray-400 mt-2">Real-time messaging platform</p>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
        <router-view />
      </div>
    </div>
  </div>
</template>
