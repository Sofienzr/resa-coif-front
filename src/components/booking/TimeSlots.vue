<script setup lang="ts">
import dayjs from 'dayjs'

interface Slot {
  startTime: string
  endTime: string
}

const props = defineProps<{
  slots: Slot[]
  modelValue: string | null
  loading?: boolean
}>()

const emit = defineEmits(['update:modelValue'])

const formatTime = (isoString: string) => {
  return dayjs(isoString).format('HH:mm')
}

const selectSlot = (slot: Slot) => {
  emit('update:modelValue', slot.startTime)
}
</script>

<template>
  <div>
    <!-- Loading state -->
    <div v-if="loading" class="flex justify-center py-8">
      <div class="loading-spinner w-8 h-8"></div>
    </div>

    <!-- Empty state -->
    <div v-else-if="slots.length === 0" class="text-center py-8">
      <svg class="w-12 h-12 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p class="mt-3 text-gray-500">Aucun créneau disponible pour cette date</p>
    </div>

    <!-- Slots grid -->
    <div v-else class="grid grid-cols-3 gap-2">
      <button
        v-for="slot in slots"
        :key="slot.startTime"
        @click="selectSlot(slot)"
        class="py-3 px-4 rounded-xl font-medium text-center transition-all duration-200"
        :class="modelValue === slot.startTime 
          ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' 
          : 'bg-white border border-gray-200 hover:border-primary-300 text-gray-700'"
      >
        {{ formatTime(slot.startTime) }}
      </button>
    </div>
  </div>
</template>

