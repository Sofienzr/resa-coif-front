<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { adminApi } from '@/services/api'

interface Stats {
  users: {
    total: number
    active: number
    inactive: number
  }
  salons: {
    total: number
    active: number
    inactive: number
  }
  appointments: number
  clients: number
}

const stats = ref<Stats | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

const fetchStats = async () => {
  try {
    loading.value = true
    const response = await adminApi.getStats()
    stats.value = response.data
  } catch (err) {
    error.value = 'Erreur lors du chargement des statistiques'
  } finally {
    loading.value = false
  }
}

onMounted(fetchStats)
</script>

<template>
  <AdminLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div>
        <h1 class="text-2xl font-bold text-white">Dashboard Admin</h1>
        <p class="text-slate-400 mt-1">Vue d'ensemble de la plateforme</p>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex justify-center py-12">
        <LoadingSpinner />
      </div>

      <!-- Error -->
      <div v-else-if="error" class="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400">
        {{ error }}
      </div>

      <!-- Stats Grid -->
      <div v-else-if="stats" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Propriétaires -->
        <div class="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-slate-400 text-sm">Propriétaires</p>
              <p class="text-3xl font-bold text-white mt-1">{{ stats.users.total }}</p>
            </div>
            <div class="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-4 flex items-center gap-4 text-sm">
            <span class="text-green-400">{{ stats.users.active }} actifs</span>
            <span class="text-slate-500">{{ stats.users.inactive }} inactifs</span>
          </div>
        </div>

        <!-- Salons -->
        <div class="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-slate-400 text-sm">Salons</p>
              <p class="text-3xl font-bold text-white mt-1">{{ stats.salons.total }}</p>
            </div>
            <div class="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
          <div class="mt-4 flex items-center gap-4 text-sm">
            <span class="text-green-400">{{ stats.salons.active }} actifs</span>
            <span class="text-slate-500">{{ stats.salons.inactive }} inactifs</span>
          </div>
        </div>

        <!-- Rendez-vous -->
        <div class="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-slate-400 text-sm">Rendez-vous</p>
              <p class="text-3xl font-bold text-white mt-1">{{ stats.appointments }}</p>
            </div>
            <div class="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <p class="mt-4 text-sm text-slate-500">Total depuis le lancement</p>
        </div>

        <!-- Clients -->
        <div class="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-slate-400 text-sm">Clients</p>
              <p class="text-3xl font-bold text-white mt-1">{{ stats.clients }}</p>
            </div>
            <div class="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
          </div>
          <p class="mt-4 text-sm text-slate-500">Clients enregistrés</p>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <router-link
          to="/admin/users"
          class="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-amber-500/50 transition-colors group"
        >
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center group-hover:bg-amber-500/30 transition-colors">
              <svg class="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <div>
              <h3 class="text-lg font-semibold text-white">Gérer les propriétaires</h3>
              <p class="text-slate-400 text-sm">Créer, activer ou désactiver des comptes</p>
            </div>
          </div>
        </router-link>

        <router-link
          to="/admin/salons"
          class="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:border-amber-500/50 transition-colors group"
        >
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center group-hover:bg-purple-500/30 transition-colors">
              <svg class="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h3 class="text-lg font-semibold text-white">Gérer les salons</h3>
              <p class="text-slate-400 text-sm">Voir et modérer les salons</p>
            </div>
          </div>
        </router-link>
      </div>
    </div>
  </AdminLayout>
</template>

