<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { servicesApi } from '@/services/api'
import DashboardLayout from '@/components/dashboard/DashboardLayout.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import AlertMessage from '@/components/common/AlertMessage.vue'

interface Service {
  id: string
  name: string
  duration: number
  price: number
  active: boolean
}

const authStore = useAuthStore()

const services = ref<Service[]>([])
const loading = ref(true)
const saving = ref(false)
const error = ref<string | null>(null)
const success = ref<string | null>(null)

// Form
const showForm = ref(false)
const editingId = ref<string | null>(null)
const formData = ref({
  name: '',
  duration: 30,
  price: 0,
})

const salonId = computed(() => authStore.currentSalon?.id)

const fetchServices = async () => {
  if (!salonId.value) return

  try {
    loading.value = true
    const response = await servicesApi.getAll(salonId.value)
    services.value = response.data
  } catch (err) {
    error.value = 'Erreur de chargement'
  } finally {
    loading.value = false
  }
}

const openForm = (service?: Service) => {
  if (service) {
    editingId.value = service.id
    formData.value = {
      name: service.name,
      duration: service.duration,
      price: service.price,
    }
  } else {
    editingId.value = null
    formData.value = { name: '', duration: 30, price: 0 }
  }
  showForm.value = true
  error.value = null
}

const closeForm = () => {
  showForm.value = false
  editingId.value = null
}

const saveService = async () => {
  if (!salonId.value) return
  if (!formData.value.name.trim()) {
    error.value = 'Le nom est obligatoire'
    return
  }

  try {
    saving.value = true
    error.value = null

    if (editingId.value) {
      await servicesApi.update(editingId.value, formData.value)
      success.value = 'Service modifié'
    } else {
      await servicesApi.create({
        salonId: salonId.value,
        ...formData.value,
      })
      success.value = 'Service créé'
    }

    closeForm()
    fetchServices()

    setTimeout(() => (success.value = null), 3000)
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Erreur lors de la sauvegarde'
  } finally {
    saving.value = false
  }
}

const toggleActive = async (service: Service) => {
  try {
    await servicesApi.update(service.id, { active: !service.active })
    service.active = !service.active
  } catch (err) {
    error.value = 'Erreur lors de la modification'
  }
}

watch(salonId, fetchServices)

onMounted(async () => {
  await authStore.initAuth()
  fetchServices()
})
</script>

<template>
  <DashboardLayout>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-xl font-bold text-gray-900">Services</h1>
      <button @click="openForm()" class="btn-primary">
        + Ajouter
      </button>
    </div>

    <AlertMessage v-if="success" type="success" :message="success" @close="success = null" class="mb-4" />
    <AlertMessage v-if="error && !showForm" type="error" :message="error" @close="error = null" class="mb-4" />

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <LoadingSpinner />
    </div>

    <!-- Empty -->
    <div v-else-if="services.length === 0 && !showForm" class="card text-center py-12">
      <p class="text-gray-500">Aucun service. Créez votre premier service !</p>
    </div>

    <!-- Form -->
    <div v-if="showForm" class="card mb-6">
      <h2 class="font-bold text-gray-900 mb-4">
        {{ editingId ? 'Modifier' : 'Nouveau' }} service
      </h2>

      <AlertMessage v-if="error" type="error" :message="error" @close="error = null" class="mb-4" />

      <div class="space-y-4">
        <div>
          <label class="label">Nom du service *</label>
          <input v-model="formData.name" type="text" class="input" placeholder="Coupe Homme" />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="label">Durée (min) *</label>
            <input v-model.number="formData.duration" type="number" min="5" step="5" class="input" />
          </div>
          <div>
            <label class="label">Prix (DT) *</label>
            <input v-model.number="formData.price" type="number" min="0" step="0.5" class="input" />
          </div>
        </div>

        <div class="flex gap-3">
          <button @click="closeForm" class="btn-outline flex-1">Annuler</button>
          <button @click="saveService" :disabled="saving" class="btn-primary flex-1">
            {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Services List -->
    <div v-if="!loading" class="space-y-3">
      <div
        v-for="service in services"
        :key="service.id"
        class="card flex items-center justify-between"
        :class="{ 'opacity-50': !service.active }"
      >
        <div>
          <h3 class="font-medium text-gray-900">{{ service.name }}</h3>
          <p class="text-sm text-gray-500">
            {{ service.duration }} min • {{ service.price }} DT
          </p>
        </div>

        <div class="flex items-center gap-2">
          <button
            @click="toggleActive(service)"
            class="p-2 rounded-lg transition-colors"
            :class="service.active ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'"
            :title="service.active ? 'Désactiver' : 'Activer'"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path v-if="service.active" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
              <path v-else d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
            </svg>
          </button>
          <button
            @click="openForm(service)"
            class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>

