<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { publicApi } from '@/services/api'
import dayjs from 'dayjs'
import 'dayjs/locale/fr'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

dayjs.locale('fr')

interface Appointment {
  id: string
  clientName: string
  clientPhone: string
  startTime: string
  endTime: string
  status: string
  service: {
    name: string
    duration: number
    price: number
  }
  salon: {
    name: string
    phone: string
    address?: string
  }
}

const route = useRoute()

const appointment = ref<Appointment | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

const fetchAppointment = async () => {
  try {
    loading.value = true
    const id = route.params.id as string
    const response = await publicApi.getAppointment(id)
    appointment.value = response.data
  } catch (err: any) {
    error.value = 'Rendez-vous introuvable'
  } finally {
    loading.value = false
  }
}

const formatDate = (date: string) => {
  return dayjs(date).format('dddd D MMMM YYYY')
}

const formatTime = (date: string) => {
  return dayjs(date).format('HH:mm')
}

onMounted(fetchAppointment)
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-green-50 to-white">
    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center min-h-screen">
      <LoadingSpinner size="lg" text="Chargement..." />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      <svg class="w-16 h-16 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
      <h1 class="text-xl font-bold text-gray-900 mt-4">{{ error }}</h1>
    </div>

    <!-- Success -->
    <div v-else-if="appointment" class="max-w-lg mx-auto px-4 py-12">
      <!-- Success Header -->
      <div class="text-center mb-8">
        <div class="w-20 h-20 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center">
          <svg class="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900">Rendez-vous confirmé !</h1>
        <p class="text-gray-500 mt-2">
          Merci {{ appointment.clientName.split(' ')[0] }} ! 🎉
        </p>
      </div>

      <!-- Appointment Details -->
      <div class="card">
        <div class="space-y-4">
          <!-- Salon -->
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <p class="font-semibold text-gray-900">{{ appointment.salon.name }}</p>
              <p v-if="appointment.salon.address" class="text-sm text-gray-500">
                {{ appointment.salon.address }}
              </p>
            </div>
          </div>

          <!-- Service -->
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 bg-secondary-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg class="w-5 h-5 text-secondary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
              </svg>
            </div>
            <div>
              <p class="font-semibold text-gray-900">{{ appointment.service.name }}</p>
              <p class="text-sm text-gray-500">
                {{ appointment.service.duration }} min • {{ appointment.service.price }} DT
              </p>
            </div>
          </div>

          <!-- Date & Time -->
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p class="font-semibold text-gray-900 capitalize">{{ formatDate(appointment.startTime) }}</p>
              <p class="text-sm text-gray-500">
                {{ formatTime(appointment.startTime) }} - {{ formatTime(appointment.endTime) }}
              </p>
            </div>
          </div>
        </div>

        <!-- Divider -->
        <hr class="my-6 border-gray-100" />

        <!-- Contact Salon -->
        <a 
          :href="`tel:${appointment.salon.phone}`"
          class="btn-outline w-full"
        >
          📞 Appeler le salon
        </a>
      </div>

      <!-- Reminder Note -->
      <div class="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
        <div class="flex gap-3">
          <svg class="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <div>
            <p class="text-sm font-medium text-blue-900">Rappel</p>
            <p class="text-sm text-blue-700 mt-1">
              Vous recevrez un rappel avant votre rendez-vous.
              En cas d'empêchement, merci de prévenir le salon.
            </p>
          </div>
        </div>
      </div>

      <!-- New Booking Button -->
      <router-link 
        :to="`/salon/${appointment.salon.name.toLowerCase().replace(/\s+/g, '-')}`"
        class="btn-primary w-full mt-6"
      >
        Nouveau rendez-vous
      </router-link>
    </div>
  </div>
</template>

