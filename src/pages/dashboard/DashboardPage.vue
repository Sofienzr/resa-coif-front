<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { dashboardApi, statsApi } from '@/services/api'
import dayjs from 'dayjs'
import 'dayjs/locale/fr'
import DashboardLayout from '@/components/dashboard/DashboardLayout.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

dayjs.locale('fr')

interface Appointment {
  id: string
  clientName: string
  clientPhone: string
  startTime: string
  endTime: string
  status: 'BOOKED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW'
  service: {
    name: string
    duration: number
    price: number
  }
  staff?: {
    name: string
  }
}

interface DashboardStats {
  today: { appointments: number }
  month: { appointments: number; noShows: number; noShowRate: number; revenue: number }
}

const authStore = useAuthStore()

const selectedDate = ref(dayjs().format('YYYY-MM-DD'))
const appointments = ref<Appointment[]>([])
const stats = ref<DashboardStats | null>(null)
const loading = ref(true)
const updatingId = ref<string | null>(null)

const salonId = computed(() => authStore.currentSalon?.id)

// Dates pour le sélecteur
const dateOptions = computed(() => {
  const dates = []
  for (let i = -3; i <= 7; i++) {
    const date = dayjs().add(i, 'day')
    dates.push({
      value: date.format('YYYY-MM-DD'),
      label: i === 0 ? "Aujourd'hui" : i === 1 ? 'Demain' : date.format('ddd D MMM'),
    })
  }
  return dates
})

const fetchData = async () => {
  if (!salonId.value) return

  try {
    loading.value = true

    const [appointmentsRes, statsRes] = await Promise.all([
      dashboardApi.getAppointments(salonId.value, { date: selectedDate.value }),
      statsApi.getDashboardStats(salonId.value),
    ])

    appointments.value = appointmentsRes.data
    stats.value = statsRes.data
  } catch (error) {
    console.error('Erreur:', error)
  } finally {
    loading.value = false
  }
}

const updateStatus = async (appointmentId: string, status: string) => {
  try {
    updatingId.value = appointmentId
    await dashboardApi.updateAppointmentStatus(appointmentId, status)
    
    // Mettre à jour localement
    const appointment = appointments.value.find(a => a.id === appointmentId)
    if (appointment) {
      appointment.status = status as any
    }
  } catch (error) {
    console.error('Erreur:', error)
  } finally {
    updatingId.value = null
  }
}

const formatTime = (date: string) => dayjs(date).format('HH:mm')

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    BOOKED: 'status-booked',
    COMPLETED: 'status-completed',
    CANCELLED: 'status-cancelled',
    NO_SHOW: 'status-no-show',
  }
  return classes[status] || ''
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    BOOKED: 'Réservé',
    COMPLETED: 'Terminé',
    CANCELLED: 'Annulé',
    NO_SHOW: 'Absent',
  }
  return labels[status] || status
}

watch(selectedDate, fetchData)
watch(salonId, fetchData)

onMounted(async () => {
  await authStore.initAuth()
  fetchData()
})
</script>

<template>
  <DashboardLayout>
    <!-- État: Pas de salon -->
    <div v-if="!authStore.hasSalons" class="min-h-[60vh] flex items-center justify-center">
      <div class="text-center max-w-md">
        <div class="w-20 h-20 bg-primary-100 rounded-2xl mx-auto mb-6 flex items-center justify-center">
          <svg class="w-10 h-10 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Bienvenue ! 👋</h2>
        <p class="text-gray-500 mb-6">
          Pour commencer à gérer vos rendez-vous, créez votre premier salon.
        </p>
        <router-link
          to="/dashboard/salons/new"
          class="btn-primary inline-flex items-center gap-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Créer mon salon
        </router-link>
        <p class="text-xs text-gray-400 mt-4">
          ℹ️ 1 salon maximum pour le moment (MVP)
        </p>
      </div>
    </div>

    <!-- Dashboard normal si salon existe -->
    <template v-else>
      <!-- Stats Cards -->
      <div v-if="stats" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="card text-center">
        <p class="text-3xl font-bold text-primary-600">{{ stats.today.appointments }}</p>
        <p class="text-sm text-gray-500">RDV aujourd'hui</p>
      </div>
      <div class="card text-center">
        <p class="text-3xl font-bold text-gray-900">{{ stats.month.appointments }}</p>
        <p class="text-sm text-gray-500">Ce mois</p>
      </div>
      <div class="card text-center">
        <p class="text-3xl font-bold text-red-600">{{ stats.month.noShows }}</p>
        <p class="text-sm text-gray-500">Absents</p>
      </div>
      <div class="card text-center">
        <p class="text-3xl font-bold text-green-600">{{ stats.month.revenue }} DT</p>
        <p class="text-sm text-gray-500">Revenus</p>
      </div>
    </div>

    <!-- Date Selector -->
    <div class="mb-6">
      <label class="label">Date</label>
      <select v-model="selectedDate" class="input">
        <option v-for="opt in dateOptions" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <LoadingSpinner text="Chargement..." />
    </div>

    <!-- Empty State -->
    <div v-else-if="appointments.length === 0" class="card text-center py-12">
      <svg class="w-16 h-16 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
      <p class="text-gray-500 mt-4">Aucun rendez-vous pour cette date</p>
    </div>

    <!-- Appointments List -->
    <div v-else class="space-y-4">
      <div
        v-for="appointment in appointments"
        :key="appointment.id"
        class="card"
      >
        <div class="flex items-start justify-between gap-4">
          <!-- Info -->
          <div class="flex-1">
            <div class="flex items-center gap-2 mb-2">
              <span class="text-lg font-bold text-gray-900">
                {{ formatTime(appointment.startTime) }}
              </span>
              <span class="text-gray-400">-</span>
              <span class="text-gray-500">
                {{ formatTime(appointment.endTime) }}
              </span>
              <span 
                class="px-2 py-0.5 rounded-full text-xs font-medium border"
                :class="getStatusClass(appointment.status)"
              >
                {{ getStatusLabel(appointment.status) }}
              </span>
            </div>
            
            <p class="font-medium text-gray-900">{{ appointment.clientName }}</p>
            <p class="text-sm text-gray-500">
              {{ appointment.service.name }} • {{ appointment.service.duration }} min
            </p>
            <a :href="`tel:${appointment.clientPhone}`" class="text-sm text-primary-600">
              📞 {{ appointment.clientPhone }}
            </a>
          </div>

          <!-- Actions -->
          <div v-if="appointment.status === 'BOOKED'" class="flex flex-col gap-2">
            <button
              @click="updateStatus(appointment.id, 'COMPLETED')"
              :disabled="updatingId === appointment.id"
              class="btn-success text-sm py-2 px-3"
            >
              ✅ Arrivé
            </button>
            <button
              @click="updateStatus(appointment.id, 'NO_SHOW')"
              :disabled="updatingId === appointment.id"
              class="btn-danger text-sm py-2 px-3"
            >
              ❌ Absent
            </button>
          </div>
        </div>
      </div>
    </div>
    </template>
  </DashboardLayout>
</template>

