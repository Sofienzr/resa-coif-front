<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { publicApi } from '@/services/api'
import dayjs from 'dayjs'
import 'dayjs/locale/fr'
import PageHeader from '@/components/common/PageHeader.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import AlertMessage from '@/components/common/AlertMessage.vue'
import ServiceCard from '@/components/booking/ServiceCard.vue'
import DatePicker from '@/components/booking/DatePicker.vue'
import TimeSlots from '@/components/booking/TimeSlots.vue'

dayjs.locale('fr')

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
  workingHours: WorkingHours[]
}

interface Slot {
  startTime: string
  endTime: string
}

interface AvailabilityResponse {
  date: string
  serviceDuration: number
  isClosed: boolean
  openTime?: string
  closeTime?: string
  slots: Slot[]
}

const route = useRoute()
const router = useRouter()

// Data
const salon = ref<Salon | null>(null)
const services = ref<Service[]>([])
const slots = ref<Slot[]>([])
const availabilityInfo = ref<AvailabilityResponse | null>(null)

// État du formulaire
const currentStep = ref(1)
const selectedService = ref<Service | null>(null)
const selectedDate = ref<string | null>(null)
const selectedTime = ref<string | null>(null)
const clientName = ref('')
const clientPhone = ref('')

// UI state
const loading = ref(true)
const loadingSlots = ref(false)
const submitting = ref(false)
const error = ref<string | null>(null)
const formErrors = ref<Record<string, string>>({})

// Étapes du booking
const steps = [
  { id: 1, name: 'Service' },
  { id: 2, name: 'Date & Heure' },
  { id: 3, name: 'Vos infos' },
]

// Trouver le premier jour ouvert
const findFirstOpenDay = () => {
  if (!salon.value?.workingHours) {
    return dayjs().format('YYYY-MM-DD')
  }
  
  const closedDays = new Set(
    salon.value.workingHours
      .filter(wh => wh.isClosed)
      .map(wh => wh.dayOfWeek)
  )
  
  // Chercher parmi les 14 prochains jours
  for (let i = 0; i < 14; i++) {
    const date = dayjs().add(i, 'day')
    const dayOfWeek = date.day()
    if (!closedDays.has(dayOfWeek)) {
      return date.format('YYYY-MM-DD')
    }
  }
  
  return dayjs().format('YYYY-MM-DD')
}

// Charger le salon
const fetchSalon = async () => {
  try {
    loading.value = true
    const slug = route.params.slug as string
    const response = await publicApi.getSalon(slug)
    salon.value = response.data
    services.value = response.data.services || []
    
    // Sélectionner le premier jour ouvert
    selectedDate.value = findFirstOpenDay()
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Erreur de chargement'
  } finally {
    loading.value = false
  }
}

// Charger les créneaux disponibles
const fetchSlots = async () => {
  if (!salon.value || !selectedService.value || !selectedDate.value) return

  try {
    loadingSlots.value = true
    const response = await publicApi.getAvailability({
      salonId: salon.value.id,
      serviceId: selectedService.value.id,
      date: selectedDate.value,
    })
    availabilityInfo.value = response.data
    slots.value = response.data.slots || []
  } catch (err) {
    slots.value = []
    availabilityInfo.value = null
  } finally {
    loadingSlots.value = false
  }
}

// Watchers
watch(selectedDate, () => {
  selectedTime.value = null
  if (currentStep.value === 2) {
    fetchSlots()
  }
})

watch(selectedService, () => {
  if (currentStep.value === 2) {
    fetchSlots()
  }
})

// Navigation étapes
const selectService = (service: Service) => {
  selectedService.value = service
}

const nextStep = () => {
  if (currentStep.value === 1 && selectedService.value) {
    currentStep.value = 2
    fetchSlots()
  } else if (currentStep.value === 2 && selectedTime.value) {
    currentStep.value = 3
  }
}

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

// Validation du formulaire
const validateForm = (): boolean => {
  formErrors.value = {}

  if (!clientName.value.trim()) {
    formErrors.value.name = 'Le nom est obligatoire'
  } else if (clientName.value.trim().length < 2) {
    formErrors.value.name = 'Le nom doit contenir au moins 2 caractères'
  }

  if (!clientPhone.value.trim()) {
    formErrors.value.phone = 'Le téléphone est obligatoire'
  } else if (!/^[0-9]{8}$/.test(clientPhone.value.trim())) {
    formErrors.value.phone = 'Le numéro doit contenir 8 chiffres'
  }

  return Object.keys(formErrors.value).length === 0
}

// Soumission
const submitBooking = async () => {
  if (!validateForm()) return
  if (!salon.value || !selectedService.value || !selectedTime.value) return

  try {
    submitting.value = true
    error.value = null

    const response = await publicApi.createAppointment({
      salonId: salon.value.id,
      serviceId: selectedService.value.id,
      clientName: clientName.value.trim(),
      clientPhone: clientPhone.value.trim(),
      startTime: selectedTime.value,
    })

    // Redirection vers confirmation
    router.push(`/booking/confirmation/${response.data.appointment.id}`)
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Erreur lors de la réservation'
  } finally {
    submitting.value = false
  }
}

// Résumé de la réservation
const bookingSummary = computed(() => {
  if (!selectedService.value || !selectedTime.value) return null
  return {
    service: selectedService.value.name,
    date: dayjs(selectedTime.value).format('dddd D MMMM YYYY'),
    time: dayjs(selectedTime.value).format('HH:mm'),
    duration: selectedService.value.duration,
    price: selectedService.value.price,
  }
})

// Horaires du jour sélectionné
const selectedDayInfo = computed(() => {
  if (!availabilityInfo.value) return null
  if (availabilityInfo.value.isClosed) {
    return { isClosed: true }
  }
  return {
    isClosed: false,
    openTime: availabilityInfo.value.openTime,
    closeTime: availabilityInfo.value.closeTime,
  }
})

onMounted(fetchSalon)
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <PageHeader 
      :title="salon?.name || 'Réservation'" 
      subtitle="Réserver un créneau"
      show-back 
    />

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-20">
      <LoadingSpinner size="lg" text="Chargement..." />
    </div>

    <div v-else class="max-w-lg mx-auto px-4 py-6">
      <!-- Error -->
      <AlertMessage v-if="error" type="error" :message="error" @close="error = null" class="mb-4" />

      <!-- Progress Steps -->
      <div class="flex items-center justify-between mb-8">
        <div
          v-for="step in steps"
          :key="step.id"
          class="flex items-center"
        >
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors"
            :class="currentStep >= step.id 
              ? 'bg-primary-600 text-white' 
              : 'bg-gray-200 text-gray-500'"
          >
            {{ step.id }}
          </div>
          <span 
            class="ml-2 text-sm font-medium hidden sm:block"
            :class="currentStep >= step.id ? 'text-gray-900' : 'text-gray-400'"
          >
            {{ step.name }}
          </span>
          <div 
            v-if="step.id < 3" 
            class="w-8 sm:w-16 h-0.5 mx-2"
            :class="currentStep > step.id ? 'bg-primary-600' : 'bg-gray-200'"
          ></div>
        </div>
      </div>

      <!-- Step 1: Service Selection -->
      <div v-if="currentStep === 1" class="space-y-4">
        <h2 class="text-lg font-bold text-gray-900">Choisir un service</h2>
        
        <ServiceCard
          v-for="service in services"
          :key="service.id"
          :service="service"
          :selected="selectedService?.id === service.id"
          @select="selectService"
        />

        <button
          @click="nextStep"
          :disabled="!selectedService"
          class="btn-primary w-full mt-6"
        >
          Continuer
        </button>
      </div>

      <!-- Step 2: Date & Time -->
      <div v-if="currentStep === 2" class="space-y-6">
        <div>
          <h2 class="text-lg font-bold text-gray-900 mb-4">Choisir une date</h2>
          <DatePicker 
            v-model="selectedDate" 
            :working-hours="salon?.workingHours"
          />
        </div>

        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-lg font-bold text-gray-900">Choisir une heure</h2>
            <!-- Afficher les horaires du jour -->
            <span 
              v-if="selectedDayInfo && !selectedDayInfo.isClosed && !loadingSlots" 
              class="text-sm text-gray-500"
            >
              {{ selectedDayInfo.openTime }} - {{ selectedDayInfo.closeTime }}
            </span>
          </div>
          
          <!-- Message jour fermé -->
          <div 
            v-if="selectedDayInfo?.isClosed && !loadingSlots" 
            class="text-center py-8 bg-red-50 rounded-xl border border-red-100"
          >
            <svg class="w-12 h-12 mx-auto text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="mt-3 text-red-600 font-medium">Fermé ce jour</p>
            <p class="text-sm text-red-500 mt-1">Veuillez choisir une autre date</p>
          </div>
          
          <!-- Time slots -->
          <TimeSlots 
            v-else
            v-model="selectedTime" 
            :slots="slots" 
            :loading="loadingSlots"
          />
        </div>

        <div class="flex gap-3">
          <button @click="prevStep" class="btn-outline flex-1">
            Retour
          </button>
          <button
            @click="nextStep"
            :disabled="!selectedTime"
            class="btn-primary flex-1"
          >
            Continuer
          </button>
        </div>
      </div>

      <!-- Step 3: Contact Info -->
      <div v-if="currentStep === 3" class="space-y-6">
        <h2 class="text-lg font-bold text-gray-900">Vos coordonnées</h2>

        <!-- Résumé -->
        <div v-if="bookingSummary" class="card bg-primary-50 border-primary-100">
          <h3 class="font-medium text-primary-900 mb-2">Récapitulatif</h3>
          <div class="text-sm text-primary-800 space-y-1">
            <p>🎯 {{ bookingSummary.service }}</p>
            <p class="capitalize">📅 {{ bookingSummary.date }}</p>
            <p>🕐 {{ bookingSummary.time }} ({{ bookingSummary.duration }} min)</p>
            <p class="font-bold">💰 {{ bookingSummary.price }} DT</p>
          </div>
        </div>

        <!-- Form -->
        <div class="space-y-4">
          <div>
            <label class="label">Votre nom *</label>
            <input
              v-model="clientName"
              type="text"
              placeholder="Ahmed Ben Ali"
              class="input"
              :class="{ 'input-error': formErrors.name }"
            />
            <p v-if="formErrors.name" class="text-sm text-red-600 mt-1">
              {{ formErrors.name }}
            </p>
          </div>

          <div>
            <label class="label">Téléphone *</label>
            <input
              v-model="clientPhone"
              type="tel"
              placeholder="98765432"
              maxlength="8"
              class="input"
              :class="{ 'input-error': formErrors.phone }"
            />
            <p v-if="formErrors.phone" class="text-sm text-red-600 mt-1">
              {{ formErrors.phone }}
            </p>
          </div>
        </div>

        <div class="flex gap-3">
          <button @click="prevStep" class="btn-outline flex-1">
            Retour
          </button>
          <button
            @click="submitBooking"
            :disabled="submitting"
            class="btn-primary flex-1"
          >
            <span v-if="submitting">Réservation...</span>
            <span v-else>Confirmer</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
