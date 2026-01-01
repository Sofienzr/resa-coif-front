<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import { adminApi } from '@/services/api'

interface User {
  id: string
  email: string
  role: string
  active: boolean
  createdAt: string
  _count: {
    salons: number
  }
}

const users = ref<User[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

// Modal création
const showCreateModal = ref(false)
const createForm = ref({
  email: '',
  password: '',
})
const creating = ref(false)
const createError = ref<string | null>(null)

// Filter
const showActiveOnly = ref(false)

const filteredUsers = computed(() => {
  let result = users.value.filter(u => u.role === 'OWNER')
  if (showActiveOnly.value) {
    result = result.filter(u => u.active)
  }
  return result
})

const fetchUsers = async () => {
  try {
    loading.value = true
    const response = await adminApi.getUsers()
    users.value = response.data
  } catch (err) {
    error.value = 'Erreur lors du chargement des utilisateurs'
  } finally {
    loading.value = false
  }
}

const toggleUserStatus = async (user: User) => {
  try {
    await adminApi.updateUserStatus(user.id, !user.active)
    user.active = !user.active
  } catch (err: any) {
    alert(err.response?.data?.message || 'Erreur lors de la mise à jour')
  }
}

const createUser = async () => {
  if (!createForm.value.email || !createForm.value.password) {
    createError.value = 'Veuillez remplir tous les champs'
    return
  }

  try {
    creating.value = true
    createError.value = null
    const response = await adminApi.createUser(createForm.value)
    users.value.unshift(response.data)
    showCreateModal.value = false
    createForm.value = { email: '', password: '' }
  } catch (err: any) {
    createError.value = err.response?.data?.message || 'Erreur lors de la création'
  } finally {
    creating.value = false
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('fr-TN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

onMounted(fetchUsers)
</script>

<template>
  <AdminLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-white">Propriétaires</h1>
          <p class="text-slate-400 mt-1">Gérer les comptes des propriétaires de salons</p>
        </div>
        <button
          @click="showCreateModal = true"
          class="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-900 font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Nouveau propriétaire
        </button>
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
          {{ filteredUsers.length }} propriétaire{{ filteredUsers.length > 1 ? 's' : '' }}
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

      <!-- Users Table -->
      <div v-else class="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <table class="w-full">
          <thead class="bg-slate-900/50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                Utilisateur
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider hidden sm:table-cell">
                Salons
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider hidden md:table-cell">
                Inscrit le
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                Statut
              </th>
              <th class="px-6 py-3 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-700">
            <tr v-for="user in filteredUsers" :key="user.id" class="hover:bg-slate-700/50">
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 bg-slate-600 rounded-full flex items-center justify-center">
                    <span class="text-sm font-medium text-white">
                      {{ user.email.charAt(0).toUpperCase() }}
                    </span>
                  </div>
                  <div>
                    <p class="text-sm font-medium text-white">{{ user.email }}</p>
                    <p class="text-xs text-slate-400">{{ user.role }}</p>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 hidden sm:table-cell">
                <span class="text-sm text-slate-300">{{ user._count.salons }}</span>
              </td>
              <td class="px-6 py-4 hidden md:table-cell">
                <span class="text-sm text-slate-400">{{ formatDate(user.createdAt) }}</span>
              </td>
              <td class="px-6 py-4">
                <span
                  :class="[
                    'px-2.5 py-1 text-xs font-medium rounded-full',
                    user.active
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-red-500/20 text-red-400'
                  ]"
                >
                  {{ user.active ? 'Actif' : 'Inactif' }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <button
                  @click="toggleUserStatus(user)"
                  :class="[
                    'px-3 py-1.5 text-xs font-medium rounded-lg transition-colors',
                    user.active
                      ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                      : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                  ]"
                >
                  {{ user.active ? 'Désactiver' : 'Activer' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Empty State -->
        <div v-if="filteredUsers.length === 0" class="text-center py-12">
          <svg class="w-12 h-12 text-slate-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          </svg>
          <p class="text-slate-400">Aucun propriétaire trouvé</p>
        </div>
      </div>
    </div>

    <!-- Create Modal -->
    <Teleport to="body">
      <div
        v-if="showCreateModal"
        class="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
        @click.self="showCreateModal = false"
      >
        <div class="bg-slate-800 rounded-xl w-full max-w-md border border-slate-700">
          <div class="p-6 border-b border-slate-700">
            <h2 class="text-lg font-semibold text-white">Nouveau propriétaire</h2>
            <p class="text-sm text-slate-400 mt-1">Ce propriétaire pourra créer un salon</p>
          </div>

          <form @submit.prevent="createUser" class="p-6 space-y-4">
            <div v-if="createError" class="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              {{ createError }}
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
              <input
                v-model="createForm.email"
                type="email"
                placeholder="owner@salon.tn"
                class="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-300 mb-1.5">Mot de passe temporaire</label>
              <input
                v-model="createForm.password"
                type="text"
                placeholder="••••••••"
                class="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                required
                minlength="6"
              />
              <p class="text-xs text-slate-500 mt-1">Minimum 6 caractères</p>
            </div>

            <div class="flex gap-3 pt-4">
              <button
                type="button"
                @click="showCreateModal = false"
                class="flex-1 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                :disabled="creating"
                class="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-900 font-medium rounded-lg transition-colors"
              >
                {{ creating ? 'Création...' : 'Créer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </AdminLayout>
</template>

