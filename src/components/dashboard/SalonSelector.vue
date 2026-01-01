<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const isOpen = ref(false)

const currentSalon = computed(() => authStore.currentSalon)
const salons = computed(() => authStore.salons)
const hasMultipleSalons = computed(() => authStore.hasMultipleSalons)

const selectSalon = (salonId: string) => {
  authStore.setCurrentSalon(salonId)
  isOpen.value = false
  // Émettre un événement pour que les pages puissent recharger leurs données
  window.dispatchEvent(new CustomEvent('salon-changed', { detail: { salonId } }))
}

const toggleDropdown = () => {
  if (hasMultipleSalons.value) {
    isOpen.value = !isOpen.value
  }
}

// Fermer le dropdown quand on clique ailleurs
const closeDropdown = () => {
  isOpen.value = false
}
</script>

<template>
  <div class="relative" v-click-outside="closeDropdown">
    <button
      @click="toggleDropdown"
      class="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors"
      :class="hasMultipleSalons ? 'hover:bg-gray-100 cursor-pointer' : 'cursor-default'"
    >
      <!-- Icône salon -->
      <div class="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
        <svg class="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      </div>
      
      <!-- Nom du salon -->
      <div class="text-left">
        <p class="font-semibold text-gray-900 text-sm leading-tight">
          {{ currentSalon?.name || 'Aucun salon' }}
        </p>
        <p v-if="hasMultipleSalons" class="text-xs text-gray-500">
          {{ salons.length }} salons
        </p>
      </div>
      
      <!-- Chevron -->
      <svg 
        v-if="hasMultipleSalons"
        class="w-4 h-4 text-gray-400 transition-transform"
        :class="{ 'rotate-180': isOpen }"
        fill="none" 
        stroke="currentColor" 
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <!-- Dropdown -->
    <Transition
      enter-active-class="transition ease-out duration-100"
      enter-from-class="transform opacity-0 scale-95"
      enter-to-class="transform opacity-100 scale-100"
      leave-active-class="transition ease-in duration-75"
      leave-from-class="transform opacity-100 scale-100"
      leave-to-class="transform opacity-0 scale-95"
    >
      <div
        v-if="isOpen && hasMultipleSalons"
        class="absolute top-full left-0 mt-1 w-64 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50"
      >
        <div class="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wider">
          Changer de salon
        </div>
        
        <button
          v-for="salon in salons"
          :key="salon.id"
          @click="selectSalon(salon.id)"
          class="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors"
          :class="{ 'bg-primary-50': salon.id === currentSalon?.id }"
        >
          <div 
            class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            :class="salon.id === currentSalon?.id ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-500'"
          >
            <span class="text-sm font-bold">{{ salon.name.charAt(0).toUpperCase() }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p 
              class="text-sm font-medium truncate"
              :class="salon.id === currentSalon?.id ? 'text-primary-700' : 'text-gray-900'"
            >
              {{ salon.name }}
            </p>
            <p class="text-xs text-gray-500 truncate">{{ salon.address || salon.phone }}</p>
          </div>
          <svg 
            v-if="salon.id === currentSalon?.id"
            class="w-5 h-5 text-primary-600 flex-shrink-0" 
            fill="currentColor" 
            viewBox="0 0 24 24"
          >
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
          </svg>
        </button>

        <!-- Divider -->
        <div class="border-t border-gray-100 my-2"></div>

        <!-- Ajouter un salon -->
        <router-link
          to="/dashboard/salons/new"
          class="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-3 text-primary-600 transition-colors"
          @click="isOpen = false"
        >
          <div class="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <span class="text-sm font-medium">Ajouter un salon</span>
        </router-link>
      </div>
    </Transition>
  </div>
</template>

