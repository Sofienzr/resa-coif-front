<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { publicApi } from '@/services/api'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import AlertMessage from '@/components/common/AlertMessage.vue'

interface Service {
  id: string
  name: string
  duration: number
  price: number
}

interface WorkingHours {
  dayOfWeek: number
  openTime: string
  closeTime: string
  isClosed: boolean
}

interface Salon {
  id: string
  name: string
  slug: string
  phone: string
  address?: string
  services: Service[]
  workingHours: WorkingHours[]
}

const route = useRoute()
const router = useRouter()

const salon = ref<Salon | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

// Noms des jours en français
const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

// Jour actuel (0-6)
const today = new Date().getDay()

// Formater les horaires pour l'affichage
const formattedWorkingHours = computed(() => {
  if (!salon.value?.workingHours) return []
  
  return salon.value.workingHours
    .sort((a, b) => {
      // Mettre Lundi en premier (réordonner pour commencer par Lundi)
      const orderA = a.dayOfWeek === 0 ? 7 : a.dayOfWeek
      const orderB = b.dayOfWeek === 0 ? 7 : b.dayOfWeek
      return orderA - orderB
    })
    .map(wh => ({
      ...wh,
      dayName: dayNames[wh.dayOfWeek],
      isToday: wh.dayOfWeek === today,
      displayTime: wh.isClosed ? 'Fermé' : `${wh.openTime} - ${wh.closeTime}`,
    }))
})

// Vérifier si le salon est ouvert maintenant
const isOpenNow = computed(() => {
  if (!salon.value?.workingHours) return false
  
  const todayHours = salon.value.workingHours.find(wh => wh.dayOfWeek === today)
  if (!todayHours || todayHours.isClosed) return false
  
  const now = new Date()
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  
  return currentTime >= todayHours.openTime && currentTime < todayHours.closeTime
})

const fetchSalon = async () => {
  try {
    loading.value = true
    error.value = null
    const slug = route.params.slug as string
    const response = await publicApi.getSalon(slug)
    salon.value = response.data
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Salon introuvable'
  } finally {
    loading.value = false
  }
}

const goToBooking = () => {
  router.push(`/salon/${salon.value?.slug}/book`)
}

onMounted(fetchSalon)
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-primary-50 to-white">
    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center min-h-screen">
      <LoadingSpinner size="lg" text="Chargement..." />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="p-4 max-w-lg mx-auto pt-20">
      <AlertMessage type="error" :message="error" @close="error = null" />
    </div>

    <!-- Content -->
    <div v-else-if="salon" class="max-w-lg mx-auto">
      <!-- Hero Section -->
      <div class="bg-primary-600 text-white pt-4 pb-20 px-6 text-center relative">
        <!-- Back Button -->
        <router-link 
          to="/" 
          class="absolute top-4 left-4 flex items-center gap-1 text-white/80 hover:text-white transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          <span class="text-sm">Tous les salons</span>
        </router-link>

        <div class="pt-8"></div>
        <div class="w-20 h-20 bg-white/20 rounded-full mx-auto mb-4 flex items-center justify-center">
          <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold">{{ salon.name }}</h1>
        
        <!-- Status ouvert/fermé -->
        <div class="mt-3">
          <span 
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium"
            :class="isOpenNow ? 'bg-green-500/20 text-green-100' : 'bg-red-500/20 text-red-100'"
          >
            <span class="w-2 h-2 rounded-full" :class="isOpenNow ? 'bg-green-400' : 'bg-red-400'"></span>
            {{ isOpenNow ? 'Ouvert' : 'Fermé' }}
          </span>
        </div>
        
        <p v-if="salon.address" class="mt-3 text-primary-100">
          📍 {{ salon.address }}
        </p>
        <a :href="`tel:${salon.phone}`" class="inline-block mt-2 text-primary-100 hover:text-white">
          📞 {{ salon.phone }}
        </a>
      </div>

      <div class="px-4 -mt-12 space-y-4">
        <!-- Working Hours Card -->
        <div class="card">
          <h2 class="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Horaires d'ouverture
          </h2>

          <div class="space-y-2">
            <div
              v-for="wh in formattedWorkingHours"
              :key="wh.dayOfWeek"
              class="flex justify-between items-center py-2 px-3 rounded-lg"
              :class="wh.isToday ? 'bg-primary-50 border border-primary-200' : ''"
            >
              <span 
                class="font-medium"
                :class="wh.isToday ? 'text-primary-700' : 'text-gray-700'"
              >
                {{ wh.dayName }}
                <span v-if="wh.isToday" class="text-xs text-primary-500 ml-1">(Aujourd'hui)</span>
              </span>
              <span 
                :class="wh.isClosed ? 'text-red-500' : (wh.isToday ? 'text-primary-600 font-semibold' : 'text-gray-600')"
              >
                {{ wh.displayTime }}
              </span>
            </div>
          </div>
        </div>

        <!-- Services Section -->
        <div class="card">
          <h2 class="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <svg class="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Nos services
          </h2>

          <div v-if="salon.services.length === 0" class="text-center py-6 text-gray-500">
            Aucun service disponible
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="service in salon.services"
              :key="service.id"
              class="flex justify-between items-center p-4 bg-gray-50 rounded-xl"
            >
              <div>
                <h3 class="font-medium text-gray-900">{{ service.name }}</h3>
                <p class="text-sm text-gray-500">{{ service.duration }} min</p>
              </div>
              <span class="text-lg font-bold text-primary-600">{{ service.price }} DT</span>
            </div>
          </div>
        </div>

        <!-- CTA Button -->
        <button
          v-if="salon.services.length > 0"
          @click="goToBooking"
          class="btn-primary w-full py-4 text-lg"
        >
          Réserver maintenant
        </button>

        <!-- Footer info -->
        <p class="text-center text-sm text-gray-400 pb-8">
          Réservation rapide • Sans compte
        </p>
      </div>
    </div>
  </div>
</template>
