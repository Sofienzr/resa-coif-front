<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import SalonSelector from './SalonSelector.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const navigation = [
  { name: 'Planning', path: '/dashboard', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { name: 'Services', path: '/dashboard/services', icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z' },
  { name: 'Horaires', path: '/dashboard/hours', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  { name: 'Équipe', path: '/dashboard/staff', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
  { name: 'Stats', path: '/dashboard/stats', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
]

const currentSalon = computed(() => authStore.currentSalon)
const hasSalons = computed(() => authStore.hasSalons)
const loadingSalons = computed(() => authStore.loadingSalons)

// Ne pas bloquer l'accès à la page de création de salon
const isNewSalonPage = computed(() => route.path === '/dashboard/salons/new')
const showNoSalonState = computed(() => !hasSalons.value && !isNewSalonPage.value)

const isActive = (path: string) => {
  if (path === '/dashboard') {
    return route.path === '/dashboard'
  }
  return route.path.startsWith(path)
}

const logout = () => {
  authStore.logout()
  router.push('/login')
}

// Initialiser l'auth au montage
onMounted(async () => {
  await authStore.initAuth()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Top Header -->
    <header class="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div class="max-w-5xl mx-auto px-4 py-2 flex items-center justify-between">
        <!-- Salon Selector -->
        <SalonSelector />
        
        <!-- Actions -->
        <div class="flex items-center gap-2">
          <!-- Lien vers le salon public -->
          <a
            v-if="currentSalon"
            :href="`/salon/${currentSalon.slug}`"
            target="_blank"
            class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="Voir la page publique"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          
          <!-- Déconnexion -->
          <button
            @click="logout"
            class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="Déconnexion"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- Loading State -->
    <div v-if="loadingSalons" class="flex items-center justify-center py-20">
      <LoadingSpinner size="lg" text="Chargement..." />
    </div>

    <!-- No Salon State -->
    <div v-else-if="showNoSalonState" class="max-w-lg mx-auto px-4 py-20 text-center">
      <div class="w-20 h-20 bg-gray-100 rounded-full mx-auto mb-6 flex items-center justify-center">
        <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      </div>
      <h2 class="text-xl font-bold text-gray-900 mb-2">Aucun salon</h2>
      <p class="text-gray-500 mb-6">
        Créez votre premier salon pour commencer à gérer vos rendez-vous.
      </p>
      <router-link to="/dashboard/salons/new" class="btn-primary">
        Créer mon salon
      </router-link>
    </div>

    <!-- Main Content -->
    <main v-else class="max-w-5xl mx-auto px-4 py-6 pb-24">
      <slot />
    </main>

    <!-- Bottom Navigation (Mobile-first) - masqué si pas de salon -->
    <nav v-if="hasSalons && !isNewSalonPage" class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50">
      <div class="max-w-5xl mx-auto px-2">
        <div class="flex justify-around">
          <router-link
            v-for="item in navigation"
            :key="item.path"
            :to="item.path"
            class="flex flex-col items-center py-3 px-3 text-xs font-medium transition-colors"
            :class="isActive(item.path) ? 'text-primary-600' : 'text-gray-500'"
          >
            <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="item.icon" />
            </svg>
            {{ item.name }}
          </router-link>
        </div>
      </div>
    </nav>
  </div>
</template>
