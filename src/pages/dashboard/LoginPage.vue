<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AlertMessage from '@/components/common/AlertMessage.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

const handleSubmit = async () => {
  if (!email.value || !password.value) {
    error.value = 'Veuillez remplir tous les champs'
    return
  }

  try {
    loading.value = true
    error.value = null

    const result = await authStore.login(email.value, password.value)

    if (result.success) {
      // Redirection basée sur le rôle
      const redirect = route.query.redirect as string
      if (redirect) {
        router.push(redirect)
      } else {
        // ADMIN → /admin, OWNER → /dashboard
        router.push(result.role === 'ADMIN' ? '/admin' : '/dashboard')
      }
    } else {
      error.value = result.message || 'Erreur de connexion'
    }
  } catch (err: any) {
    error.value = 'Erreur de connexion'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center">
          <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-white">Resa Tunisie</h1>
        <p class="text-primary-200 mt-1">Espace propriétaire</p>
      </div>

      <!-- Form Card -->
      <div class="card">
        <h2 class="text-xl font-bold text-gray-900 mb-6 text-center">Connexion</h2>

        <AlertMessage 
          v-if="error" 
          type="error" 
          :message="error" 
          @close="error = null"
          class="mb-4"
        />

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="label">Email</label>
            <input
              v-model="email"
              type="email"
              placeholder="votre@email.com"
              class="input"
              autocomplete="email"
            />
          </div>

          <div>
            <label class="label">Mot de passe</label>
            <input
              v-model="password"
              type="password"
              placeholder="••••••••"
              class="input"
              autocomplete="current-password"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="btn-primary w-full"
          >
            <span v-if="loading" class="flex items-center justify-center gap-2">
              <div class="loading-spinner w-5 h-5 border-2"></div>
              Connexion...
            </span>
            <span v-else>Se connecter</span>
          </button>
        </form>

        <!-- Demo credentials -->
        <div class="mt-6 p-4 bg-gray-50 rounded-xl space-y-2">
          <p class="text-xs text-gray-500 text-center">
            <strong>👑 Admin:</strong> admin@resa.tn / admin123
          </p>
          <p class="text-xs text-gray-500 text-center">
            <strong>🏪 Owner:</strong> demo@salon.tn / password123
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

