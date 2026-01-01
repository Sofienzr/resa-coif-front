<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { adminApi } from '@/services/api'

interface Salon {
  id: string
  name: string
  slug: string
  phone: string
  address?: string
  active: boolean
  createdAt: string
  owner: {
    id: string
    email: string
  }
  _count: {
    services: number
    staff: number
    appointments: number
  }
}

const salons = ref<Salon[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

// Filter
const showActiveOnly = ref(false)

const filteredSalons = computed(() => {
  if (showActiveOnly.value) {
    return salons.value.filter(s => s.active)
  }
  return salons.value
})

const fetchSalons = async () => {
  try {
    loading.value = true
    const response = await adminApi.getSalons()
    salons.value = response.data
  } catch (err) {
    error.value = 'Erreur lors du chargement des salons'
  } finally {
    loading.value = false
  }
}

const toggleSalonStatus = async (salon: Salon) => {
  try {
    await adminApi.updateSalonStatus(salon.id, !salon.active)
    salon.active = !salon.active
  } catch (err: any) {
    alert(err.response?.data?.message || 'Erreur lors de la mise à jour')
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('fr-TN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

onMounted(fetchSalons)
</script>

<template>
  <AdminLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-white">Salons</h1>
        <p class="text-slate-400 mt-1">Gérer tous les salons de la plateforme</p>
      </div>

      <!-- Filters -->
      <div class="flex items-center gap-4">
        <label class="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            v-model="showActiveOnly"
            class="w-4 h-4 rounded bg-slate-700 border-slate-600 text-amber-500 focus:ring-amber-500/50"
          />
          Afficher uniquement les actifs
        </label>
        <span class="text-sm text-slate-500">
          {{ filteredSalons.length }} salon{{ filteredSalons.length > 1 ? 's' : '' }}
        </span>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex justify-center py-12">
        <LoadingSpinner />
      </div>

      <!-- Error -->
      <div v-else-if="error" class="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400">
        {{ error }}
      </div>

      <!-- Salons Grid -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div
          v-for="salon in filteredSalons"
          :key="salon.id"
          class="bg-slate-800 rounded-xl border border-slate-700 p-6"
        >
          <div class="flex items-start justify-between mb-4">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                <svg class="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h3 class="text-lg font-semibold text-white">{{ salon.name }}</h3>
                <p class="text-sm text-slate-400">{{ salon.slug }}</p>
              </div>
            </div>
            <span
              :class="[
                'px-2.5 py-1 text-xs font-medium rounded-full',
                salon.active
                  ? 'bg-green-500/20 text-green-400'
                  : 'bg-red-500/20 text-red-400'
              ]"
            >
              {{ salon.active ? 'Actif' : 'Inactif' }}
            </span>
          </div>

          <!-- Info -->
          <div class="space-y-2 mb-4">
            <div class="flex items-center gap-2 text-sm text-slate-400">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>{{ salon.owner.email }}</span>
            </div>
            <div v-if="salon.address" class="flex items-center gap-2 text-sm text-slate-400">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              <span>{{ salon.address }}</span>
            </div>
            <div class="flex items-center gap-2 text-sm text-slate-400">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span>{{ salon.phone }}</span>
            </div>
          </div>

          <!-- Stats -->
          <div class="flex items-center gap-4 py-3 border-t border-slate-700">
            <div class="text-center flex-1">
              <p class="text-lg font-semibold text-white">{{ salon._count.services }}</p>
              <p class="text-xs text-slate-400">Services</p>
            </div>
            <div class="text-center flex-1">
              <p class="text-lg font-semibold text-white">{{ salon._count.staff }}</p>
              <p class="text-xs text-slate-400">Staff</p>
            </div>
            <div class="text-center flex-1">
              <p class="text-lg font-semibold text-white">{{ salon._count.appointments }}</p>
              <p class="text-xs text-slate-400">RDV</p>
            </div>
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-between pt-3 border-t border-slate-700">
            <span class="text-xs text-slate-500">
              Créé le {{ formatDate(salon.createdAt) }}
            </span>
            <div class="flex items-center gap-2">
              <a
                :href="`/salon/${salon.slug}`"
                target="_blank"
                class="px-3 py-1.5 text-xs font-medium bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Voir
              </a>
              <button
                @click="toggleSalonStatus(salon)"
                :class="[
                  'px-3 py-1.5 text-xs font-medium rounded-lg transition-colors',
                  salon.active
                    ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                    : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                ]"
              >
                {{ salon.active ? 'Désactiver' : 'Activer' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="!loading && filteredSalons.length === 0" class="text-center py-12">
        <svg class="w-16 h-16 text-slate-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
        <p class="text-slate-400">Aucun salon trouvé</p>
      </div>
    </div>
  </AdminLayout>
</template>

