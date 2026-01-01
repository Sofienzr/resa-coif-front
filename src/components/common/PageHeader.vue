<script setup lang="ts">
import { useRouter } from 'vue-router'

defineProps<{
  title: string
  subtitle?: string
  showBack?: boolean
}>()

const router = useRouter()
</script>

<template>
  <header class="bg-white border-b border-gray-100 sticky top-0 z-40">
    <div class="max-w-lg mx-auto px-4 py-4">
      <div class="flex items-center gap-3">
        <button
          v-if="showBack"
          @click="router.back()"
          class="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 class="text-xl font-bold text-gray-900">{{ title }}</h1>
          <p v-if="subtitle" class="text-sm text-gray-500">{{ subtitle }}</p>
        </div>
      </div>
    </div>
  </header>
</template>

