<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { workingHoursApi } from '@/services/api'
import DashboardLayout from '@/components/dashboard/DashboardLayout.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import AlertMessage from '@/components/common/AlertMessage.vue'

interface WorkingHour {
  id?: string
  dayOfWeek: number
  openTime: string
  closeTime: string
  isClosed: boolean
}

const authStore = useAuthStore()

const workingHours = ref<WorkingHour[]>([])
const loading = ref(true)
const saving = ref(false)
const error = ref<string | null>(null)
const success = ref<string | null>(null)

const salonId = computed(() => authStore.currentSalon?.id)

// Noms des jours (commençant par Lundi)
const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

// Horaires par défaut
const defaultHours: WorkingHour[] = [
  { dayOfWeek: 0, openTime: '09:00', closeTime: '19:00', isClosed: true },
  { dayOfWeek: 1, openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 2, openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 3, openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 4, openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 5, openTime: '09:00', closeTime: '19:00', isClosed: false },
  { dayOfWeek: 6, openTime: '09:00', closeTime: '17:00', isClosed: false },
]

// Réorganiser pour commencer par Lundi
const sortedWorkingHours = computed(() => {
  return [...workingHours.value].sort((a, b) => {
    const orderA = a.dayOfWeek === 0 ? 7 : a.dayOfWeek
    const orderB = b.dayOfWeek === 0 ? 7 : b.dayOfWeek
    return orderA - orderB
  })
})

const fetchWorkingHours = async () => {
  if (!salonId.value) return

  try {
    loading.value = true
    const response = await workingHoursApi.getAll(salonId.value)
    
    if (response.data.length === 0) {
      // Si pas d'horaires, utiliser les valeurs par défaut
      workingHours.value = [...defaultHours]
    } else {
      workingHours.value = response.data
    }
  } catch (err) {
    // En cas d'erreur, utiliser les valeurs par défaut
    workingHours.value = [...defaultHours]
  } finally {
    loading.value = false
  }
}

const toggleClosed = (dayOfWeek: number) => {
  const hour = workingHours.value.find(h => h.dayOfWeek === dayOfWeek)
  if (hour) {
    hour.isClosed = !hour.isClosed
  }
}

const saveWorkingHours = async () => {
  if (!salonId.value) return

  try {
    saving.value = true
    error.value = null

    await workingHoursApi.update(salonId.value, workingHours.value)

    success.value = 'Horaires enregistrés avec succès'
    setTimeout(() => (success.value = null), 3000)
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Erreur lors de la sauvegarde'
  } finally {
    saving.value = false
  }
}

// Générer les options d'heures
const timeOptions = computed(() => {
  const options = []
  for (let h = 6; h <= 23; h++) {
    for (let m = 0; m < 60; m += 30) {
      const time = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
      options.push(time)
    }
  }
  return options
})

watch(salonId, fetchWorkingHours)

onMounted(async () => {
  await authStore.initAuth()
  fetchWorkingHours()
})
</script>

<template>
  <DashboardLayout>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-xl font-bold text-gray-900">Horaires d'ouverture</h1>
    </div>

    <AlertMessage v-if="success" type="success" :message="success" @close="success = null" class="mb-4" />
    <AlertMessage v-if="error" type="error" :message="error" @close="error = null" class="mb-4" />

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <LoadingSpinner />
    </div>

    <!-- Form -->
    <div v-else class="space-y-4">
      <div
        v-for="wh in sortedWorkingHours"
        :key="wh.dayOfWeek"
        class="card"
      >
        <div class="flex items-center justify-between gap-4">
          <!-- Jour -->
          <div class="w-28">
            <span class="font-medium text-gray-900">{{ dayNames[wh.dayOfWeek] }}</span>
          </div>

          <!-- Toggle fermé -->
          <button
            @click="toggleClosed(wh.dayOfWeek)"
            class="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors"
            :class="wh.isClosed 
              ? 'bg-red-100 text-red-700' 
              : 'bg-green-100 text-green-700'"
          >
            <span class="w-2 h-2 rounded-full" :class="wh.isClosed ? 'bg-red-500' : 'bg-green-500'"></span>
            {{ wh.isClosed ? 'Fermé' : 'Ouvert' }}
          </button>

          <!-- Horaires -->
          <div 
            v-if="!wh.isClosed" 
            class="flex items-center gap-2 flex-1 justify-end"
          >
            <select 
              v-model="wh.openTime" 
              class="input w-28 py-2 text-sm"
            >
              <option v-for="time in timeOptions" :key="time" :value="time">
                {{ time }}
              </option>
            </select>
            <span class="text-gray-400">-</span>
            <select 
              v-model="wh.closeTime" 
              class="input w-28 py-2 text-sm"
            >
              <option v-for="time in timeOptions" :key="time" :value="time">
                {{ time }}
              </option>
            </select>
          </div>
          <div v-else class="flex-1"></div>
        </div>
      </div>

      <!-- Save Button -->
      <button
        @click="saveWorkingHours"
        :disabled="saving"
        class="btn-primary w-full mt-6"
      >
        {{ saving ? 'Enregistrement...' : 'Enregistrer les horaires' }}
      </button>

      <!-- Info -->
      <p class="text-sm text-gray-500 text-center">
        Les créneaux de réservation seront générés automatiquement selon ces horaires.
      </p>
    </div>
  </DashboardLayout>
</template>

