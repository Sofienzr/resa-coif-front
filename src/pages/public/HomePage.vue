<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { publicApi } from '@/services/api'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

interface Salon {
  id: string
  name: string
  slug: string
  phone: string
  address?: string
  _count: {
    services: number
    staff: number
  }
  workingHours: {
    dayOfWeek: number
    openTime: string
    closeTime: string
    isClosed: boolean
  }[]
}

const salons = ref<Salon[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']

const fetchSalons = async () => {
  try {
    loading.value = true
    const response = await publicApi.getAllSalons()
    salons.value = response.data
  } catch (err) {
    error.value = 'Impossible de charger les salons'
  } finally {
    loading.value = false
  }
}

const getTodayHours = (salon: Salon) => {
  const today = new Date().getDay()
  const hours = salon.workingHours?.find(wh => wh.dayOfWeek === today)
  
  if (!hours || hours.isClosed) {
    return { isOpen: false, text: 'Fermé aujourd\'hui' }
  }
  
  return { 
    isOpen: true, 
    text: `${hours.openTime} - ${hours.closeTime}` 
  }
}

const isCurrentlyOpen = (salon: Salon) => {
  const now = new Date()
  const today = now.getDay()
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  
  const hours = salon.workingHours?.find(wh => wh.dayOfWeek === today)
  
  if (!hours || hours.isClosed) return false
  
  return currentTime >= hours.openTime && currentTime <= hours.closeTime
}

onMounted(fetchSalons)
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 via-white to-primary-50">
    <!-- Hero Section -->
    <header class="relative overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-r from-primary-600 to-secondary-600 opacity-95"></div>
      <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djJoLTJ2LTJoMnptMC00aDJ2MmgtMnYtMnptLTQgMHYyaC0ydi0yaDJ6bTIgMGgydjJoLTJ2LTJ6bS0yLTR2MmgtMnYtMmgyem0yIDB2Mmgydi0yaC0yem0tMi00aDJ2MmgtMnYtMnptMiAwdjJoMnYtMmgtMnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
      
      <div class="relative max-w-5xl mx-auto px-4 py-16 text-center">
        <div class="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-white/90 text-sm mb-6">
          <span class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          Réservation en ligne 24h/24
        </div>
        
        <h1 class="text-4xl md:text-5xl font-bold text-white mb-4">
          Réservez votre moment<br class="hidden md:block" /> de <span class="text-primary-200">bien-être</span>
        </h1>
        
        <p class="text-lg text-white/80 max-w-xl mx-auto mb-8">
          Découvrez les meilleurs salons de beauté et spas en Tunisie. 
          Réservez en quelques clics, sans compte requis.
        </p>
        
        <div class="flex items-center justify-center gap-4 text-white/60 text-sm">
          <span class="flex items-center gap-1">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
            </svg>
            Sans inscription
          </span>
          <span class="flex items-center gap-1">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
            </svg>
            Confirmation immédiate
          </span>
          <span class="flex items-center gap-1">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
            </svg>
            100% gratuit
          </span>
        </div>
      </div>
    </header>

    <!-- Salons List -->
    <main class="max-w-5xl mx-auto px-4 py-12">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Nos salons partenaires</h2>
          <p class="text-gray-500 mt-1">Choisissez votre salon pour réserver</p>
        </div>
        <span v-if="!loading && salons.length > 0" class="text-sm text-gray-500">
          {{ salons.length }} salon{{ salons.length > 1 ? 's' : '' }} disponible{{ salons.length > 1 ? 's' : '' }}
        </span>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex justify-center py-20">
        <LoadingSpinner size="lg" text="Chargement des salons..." />
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center py-20">
        <div class="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
          <svg class="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p class="text-gray-500">{{ error }}</p>
        <button @click="fetchSalons" class="btn-primary mt-4">Réessayer</button>
      </div>

      <!-- Empty State -->
      <div v-else-if="salons.length === 0" class="text-center py-20">
        <div class="w-20 h-20 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
          <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 mb-2">Aucun salon disponible</h3>
        <p class="text-gray-500">Revenez bientôt pour découvrir nos partenaires.</p>
      </div>

      <!-- Salons Grid -->
      <div v-else class="grid gap-6 md:grid-cols-2">
        <router-link
          v-for="salon in salons"
          :key="salon.id"
          :to="`/salon/${salon.slug}`"
          class="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:border-primary-200 transition-all duration-300"
        >
          <!-- Salon Header -->
          <div class="bg-gradient-to-r from-primary-500 to-secondary-500 p-6 text-white relative overflow-hidden">
            <div class="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
            <div class="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2"></div>
            
            <div class="relative">
              <div class="flex items-start justify-between">
                <div>
                  <h3 class="text-xl font-bold mb-1">{{ salon.name }}</h3>
                  <p v-if="salon.address" class="text-white/80 text-sm flex items-center gap-1">
                    <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {{ salon.address }}
                  </p>
                </div>
                
                <!-- Status Badge -->
                <div 
                  class="px-3 py-1 rounded-full text-xs font-medium"
                  :class="isCurrentlyOpen(salon) ? 'bg-green-400/20 text-green-100' : 'bg-white/20 text-white/90'"
                >
                  {{ isCurrentlyOpen(salon) ? 'Ouvert' : 'Fermé' }}
                </div>
              </div>
            </div>
          </div>

          <!-- Salon Info -->
          <div class="p-6">
            <div class="flex items-center gap-6 mb-4">
              <div class="flex items-center gap-2 text-gray-600">
                <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
                <span class="text-sm">{{ salon._count.services }} service{{ salon._count.services > 1 ? 's' : '' }}</span>
              </div>
              <div class="flex items-center gap-2 text-gray-600">
                <svg class="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span class="text-sm">{{ salon._count.staff }} professionnel{{ salon._count.staff > 1 ? 's' : '' }}</span>
              </div>
            </div>

            <!-- Today's Hours -->
            <div class="flex items-center justify-between pt-4 border-t border-gray-100">
              <div class="flex items-center gap-2">
                <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span class="text-sm text-gray-600">
                  Aujourd'hui : 
                  <span :class="getTodayHours(salon).isOpen ? 'text-green-600 font-medium' : 'text-gray-500'">
                    {{ getTodayHours(salon).text }}
                  </span>
                </span>
              </div>
              
              <span class="text-primary-600 font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                Réserver
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </div>
        </router-link>
      </div>
    </main>

    <!-- Footer -->
    <footer class="border-t border-gray-100 bg-white mt-12">
      <div class="max-w-5xl mx-auto px-4 py-8 text-center">
        <p class="text-gray-500 text-sm">
          © {{ new Date().getFullYear() }} Resa Tunisie — Plateforme de réservation en ligne
        </p>
        <div class="mt-4 flex items-center justify-center gap-6 text-sm text-gray-400">
          <router-link to="/login" class="hover:text-primary-600 transition-colors">
            Espace propriétaire
          </router-link>
        </div>
      </div>
    </footer>
  </div>
</template>

