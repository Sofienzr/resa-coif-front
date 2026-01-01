<script setup lang="ts">
import { computed } from 'vue'
import dayjs from 'dayjs'
import 'dayjs/locale/fr'

dayjs.locale('fr')

interface WorkingHours {
  dayOfWeek: number
  openTime: string
  closeTime: string
  isClosed: boolean
}

const props = defineProps<{
  modelValue: string | null
  workingHours?: WorkingHours[]
}>()

const emit = defineEmits(['update:modelValue'])

// Créer une map des jours fermés
const closedDays = computed(() => {
  if (!props.workingHours) return new Set<number>()
  return new Set(
    props.workingHours
      .filter(wh => wh.isClosed)
      .map(wh => wh.dayOfWeek)
  )
})

// Générer les 14 prochains jours
const availableDates = computed(() => {
  const dates = []
  for (let i = 0; i < 14; i++) {
    const date = dayjs().add(i, 'day')
    const dayOfWeek = date.day() // 0 = Dimanche, 6 = Samedi
    const isClosed = closedDays.value.has(dayOfWeek)
    
    dates.push({
      value: date.format('YYYY-MM-DD'),
      dayName: date.format('ddd'),
      dayNumber: date.format('D'),
      monthName: date.format('MMM'),
      isToday: i === 0,
      isClosed,
    })
  }
  return dates
})

const selectDate = (dateValue: string, isClosed: boolean) => {
  if (isClosed) return // Ne pas permettre la sélection d'un jour fermé
  emit('update:modelValue', dateValue)
}
</script>

<template>
  <div class="overflow-x-auto -mx-4 px-4">
    <div class="flex gap-2 pb-2">
      <button
        v-for="date in availableDates"
        :key="date.value"
        @click="selectDate(date.value, date.isClosed)"
        :disabled="date.isClosed"
        class="flex-shrink-0 w-16 py-3 px-2 rounded-xl text-center transition-all duration-200"
        :class="[
          date.isClosed 
            ? 'bg-gray-100 border border-gray-200 opacity-50 cursor-not-allowed' 
            : modelValue === date.value 
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' 
              : 'bg-white border border-gray-200 hover:border-primary-300 cursor-pointer'
        ]"
      >
        <div 
          class="text-xs uppercase font-medium" 
          :class="[
            date.isClosed 
              ? 'text-gray-400' 
              : modelValue === date.value 
                ? 'text-primary-100' 
                : 'text-gray-500'
          ]"
        >
          {{ date.isToday ? 'Auj.' : date.dayName }}
        </div>
        <div 
          class="text-2xl font-bold mt-1"
          :class="date.isClosed ? 'text-gray-400' : ''"
        >
          {{ date.dayNumber }}
        </div>
        <div 
          class="text-xs" 
          :class="[
            date.isClosed 
              ? 'text-red-400' 
              : modelValue === date.value 
                ? 'text-primary-100' 
                : 'text-gray-400'
          ]"
        >
          {{ date.isClosed ? 'Fermé' : date.monthName }}
        </div>
      </button>
    </div>
  </div>
</template>
