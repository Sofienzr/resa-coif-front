<script setup lang="ts">
interface Service {
  id: string
  name: string
  duration: number
  price: number
}

defineProps<{
  service: Service
  selected?: boolean
}>()

const emit = defineEmits(['select'])
</script>

<template>
  <button
    @click="emit('select', service)"
    class="w-full text-left p-4 rounded-xl border-2 transition-all duration-200"
    :class="selected 
      ? 'border-primary-500 bg-primary-50' 
      : 'border-gray-200 bg-white hover:border-gray-300'"
  >
    <div class="flex justify-between items-start gap-3">
      <div class="flex-1">
        <h3 class="font-semibold text-gray-900">{{ service.name }}</h3>
        <p class="text-sm text-gray-500 mt-1">{{ service.duration }} min</p>
      </div>
      <div class="text-right">
        <span class="text-lg font-bold text-primary-600">{{ service.price }} DT</span>
      </div>
    </div>
    
    <!-- Indicateur de sélection -->
    <div
      v-if="selected"
      class="mt-3 flex items-center gap-2 text-primary-600 text-sm font-medium"
    >
      <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
      </svg>
      Sélectionné
    </div>
  </button>
</template>

