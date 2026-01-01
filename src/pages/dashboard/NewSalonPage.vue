<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import DashboardLayout from '@/components/dashboard/DashboardLayout.vue'
import AlertMessage from '@/components/common/AlertMessage.vue'

const router = useRouter()
const authStore = useAuthStore()

const formData = ref({
  name: '',
  phone: '',
  address: '',
})

const saving = ref(false)
const error = ref<string | null>(null)

const validateForm = () => {
  if (!formData.value.name.trim()) {
    error.value = 'Le nom du salon est obligatoire'
    return false
  }
  if (formData.value.name.trim().length < 2) {
    error.value = 'Le nom doit contenir au moins 2 caractères'
    return false
  }
  if (!formData.value.phone.trim()) {
    error.value = 'Le numéro de téléphone est obligatoire'
    return false
  }
  return true
}

const submit = async () => {
  if (!validateForm()) return

  try {
    saving.value = true
    error.value = null

    const result = await authStore.createSalon({
      name: formData.value.name.trim(),
      phone: formData.value.phone.trim(),
      address: formData.value.address.trim() || undefined,
    })

    if (result.success) {
      // Rediriger vers le dashboard avec le nouveau salon sélectionné
      router.push('/dashboard')
    } else {
      error.value = result.message || 'Erreur lors de la création'
    }
  } catch (err: any) {
    error.value = 'Erreur lors de la création du salon'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <DashboardLayout>
    <div class="max-w-md mx-auto">
      <!-- Header -->
      <div class="flex items-center gap-4 mb-6">
        <button
          @click="router.back()"
          class="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-xl font-bold text-gray-900">Nouveau salon</h1>
      </div>

      <!-- Limite atteinte -->
      <div v-if="authStore.hasReachedSalonLimit" class="card text-center">
        <div class="w-16 h-16 bg-amber-100 rounded-2xl mx-auto mb-4 flex items-center justify-center">
          <svg class="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 class="text-lg font-semibold text-gray-900 mb-2">Limite atteinte</h2>
        <p class="text-gray-500 mb-4">
          Vous avez déjà un salon.<br>
          La version MVP est limitée à 1 salon par compte.
        </p>
        <router-link to="/dashboard" class="btn-primary inline-block">
          Retour au dashboard
        </router-link>
      </div>

      <!-- Form -->
      <div v-else class="card">
        <AlertMessage 
          v-if="error" 
          type="error" 
          :message="error" 
          @close="error = null" 
          class="mb-4" 
        />

        <form @submit.prevent="submit" class="space-y-4">
          <div>
            <label class="label">Nom du salon *</label>
            <input
              v-model="formData.name"
              type="text"
              class="input"
              placeholder="Mon Salon de Beauté"
              autofocus
            />
          </div>

          <div>
            <label class="label">Téléphone *</label>
            <input
              v-model="formData.phone"
              type="tel"
              class="input"
              placeholder="71 234 567"
            />
          </div>

          <div>
            <label class="label">Adresse (optionnel)</label>
            <input
              v-model="formData.address"
              type="text"
              class="input"
              placeholder="123 Avenue Habib Bourguiba, Tunis"
            />
          </div>

          <div class="pt-4">
            <button
              type="submit"
              :disabled="saving"
              class="btn-primary w-full"
            >
              {{ saving ? 'Création...' : 'Créer le salon' }}
            </button>
          </div>
        </form>

        <!-- Info -->
        <p class="text-sm text-gray-500 text-center mt-4">
          Les horaires d'ouverture par défaut seront appliqués.<br>
          Vous pourrez les modifier ensuite.
        </p>
      </div>
    </div>
  </DashboardLayout>
</template>

