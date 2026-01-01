<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { statsApi } from '@/services/api'
import dayjs from 'dayjs'
import DashboardLayout from '@/components/dashboard/DashboardLayout.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

interface NoShowStats {
  period: string
  totalNoShows: number
  totalDurationMinutes: number
  estimatedLossTND: number
  noShowsByService: {
    serviceName: string
    count: number
    durationMinutes: number
    lostRevenue: number
  }[]
}

const authStore = useAuthStore()

const stats = ref<NoShowStats | null>(null)
const loading = ref(true)

// Sélection du mois
const selectedMonth = ref(dayjs().month() + 1)
const selectedYear = ref(dayjs().year())

const salonId = computed(() => authStore.currentSalon?.id)

const months = [
  { value: 1, label: 'Janvier' },
  { value: 2, label: 'Février' },
  { value: 3, label: 'Mars' },
  { value: 4, label: 'Avril' },
  { value: 5, label: 'Mai' },
  { value: 6, label: 'Juin' },
  { value: 7, label: 'Juillet' },
  { value: 8, label: 'Août' },
  { value: 9, label: 'Septembre' },
  { value: 10, label: 'Octobre' },
  { value: 11, label: 'Novembre' },
  { value: 12, label: 'Décembre' },
]

const years = computed(() => {
  const current = dayjs().year()
  return [current - 1, current, current + 1]
})

const fetchStats = async () => {
  if (!salonId.value) return

  try {
    loading.value = true
    const response = await statsApi.getNoShowStats(salonId.value, {
      month: selectedMonth.value,
      year: selectedYear.value,
    })
    stats.value = response.data
  } catch (error) {
    console.error('Erreur:', error)
  } finally {
    loading.value = false
  }
}

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours > 0) {
    return `${hours}h ${mins}min`
  }
  return `${mins} min`
}

watch([selectedMonth, selectedYear], fetchStats)
watch(salonId, fetchStats)

onMounted(async () => {
  await authStore.initAuth()
  fetchStats()
})
</script>

<template>
  <DashboardLayout>
    <h1 class="text-xl font-bold text-gray-900 mb-6">Statistiques No-Shows</h1>

    <!-- Period Selector -->
    <div class="card mb-6">
      <div class="flex gap-4">
        <div class="flex-1">
          <label class="label">Mois</label>
          <select v-model="selectedMonth" class="input">
            <option v-for="month in months" :key="month.value" :value="month.value">
              {{ month.label }}
            </option>
          </select>
        </div>
        <div class="w-28">
          <label class="label">Année</label>
          <select v-model="selectedYear" class="input">
            <option v-for="year in years" :key="year" :value="year">
              {{ year }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <LoadingSpinner />
    </div>

    <div v-else-if="stats">
      <!-- Main Stats -->
      <div class="grid grid-cols-3 gap-4 mb-6">
        <div class="card text-center">
          <div class="text-4xl font-bold text-red-600">{{ stats.totalNoShows }}</div>
          <p class="text-sm text-gray-500 mt-1">Absences</p>
        </div>
        <div class="card text-center">
          <div class="text-2xl font-bold text-orange-600">
            {{ formatDuration(stats.totalDurationMinutes) }}
          </div>
          <p class="text-sm text-gray-500 mt-1">Temps perdu</p>
        </div>
        <div class="card text-center">
          <div class="text-2xl font-bold text-gray-900">{{ stats.estimatedLossTND }} DT</div>
          <p class="text-sm text-gray-500 mt-1">Perte estimée</p>
        </div>
      </div>

      <!-- No data -->
      <div v-if="stats.totalNoShows === 0" class="card text-center py-12">
        <svg class="w-16 h-16 mx-auto text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p class="text-gray-500 mt-4">Aucun no-show ce mois-ci ! 🎉</p>
      </div>

      <!-- By Service -->
      <div v-else class="card">
        <h2 class="font-bold text-gray-900 mb-4">Détail par service</h2>

        <div class="space-y-4">
          <div
            v-for="(item, index) in stats.noShowsByService"
            :key="index"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
          >
            <div>
              <h3 class="font-medium text-gray-900">{{ item.serviceName }}</h3>
              <p class="text-sm text-gray-500">
                {{ item.count }} absence(s) • {{ formatDuration(item.durationMinutes) }}
              </p>
            </div>
            <div class="text-right">
              <span class="text-lg font-bold text-red-600">-{{ item.lostRevenue }} DT</span>
            </div>
          </div>
        </div>

        <!-- Visual Bar Chart -->
        <div class="mt-6 pt-6 border-t border-gray-100">
          <h3 class="text-sm font-medium text-gray-700 mb-3">Répartition</h3>
          <div class="space-y-2">
            <div
              v-for="(item, index) in stats.noShowsByService"
              :key="index"
              class="flex items-center gap-3"
            >
              <span class="text-xs text-gray-500 w-24 truncate">{{ item.serviceName }}</span>
              <div class="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  class="bg-red-500 h-2 rounded-full"
                  :style="{ width: `${(item.count / stats.totalNoShows) * 100}%` }"
                ></div>
              </div>
              <span class="text-xs text-gray-600 w-8">{{ item.count }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

