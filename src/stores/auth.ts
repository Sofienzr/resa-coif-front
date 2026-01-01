import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import api from '@/services/api'

// Types de rôles
export type UserRole = 'ADMIN' | 'OWNER'

interface User {
  id: string
  email: string
  role: UserRole
}

interface Salon {
  id: string
  name: string
  slug: string
  phone: string
  address?: string
  active?: boolean
  _count?: {
    services: number
    staff: number
    appointments: number
  }
}

export const useAuthStore = defineStore('auth', () => {
  // State
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<User | null>(null)
  const salons = ref<Salon[]>([])
  const currentSalonId = ref<string | null>(localStorage.getItem('currentSalonId'))
  const loadingSalons = ref(false)
  const initialized = ref(false)

  // Getters
  const isAuthenticated = computed(() => !!token.value)
  
  // Rôles
  const isAdmin = computed(() => user.value?.role === 'ADMIN')
  const isOwner = computed(() => user.value?.role === 'OWNER')
  
  const currentSalon = computed(() => {
    if (!currentSalonId.value || salons.value.length === 0) return null
    const found = salons.value.find(s => s.id === currentSalonId.value)
    // Si le salon sélectionné n'existe plus, prendre le premier
    return found || salons.value[0] || null
  })

  const hasSalons = computed(() => salons.value.length > 0)
  const hasMultipleSalons = computed(() => salons.value.length > 1)
  const needsSalonSelection = computed(() => hasSalons.value && !currentSalon.value)
  
  // Un OWNER a atteint la limite MVP s'il a déjà 1 salon
  const hasReachedSalonLimit = computed(() => isOwner.value && salons.value.length >= 1)

  // Actions
  async function login(email: string, password: string) {
    try {
      const response = await api.post('/auth/login', { email, password })
      const { accessToken, user: userData } = response.data

      token.value = accessToken
      user.value = userData
      localStorage.setItem('token', accessToken)

      // Pour les OWNER, récupérer les salons
      // Pour les ADMIN, pas de salons personnels
      if (userData.role === 'OWNER') {
        await fetchSalons()
      }

      return { success: true, role: userData.role as UserRole }
    } catch (error: any) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erreur de connexion' 
      }
    }
  }

  async function fetchMe() {
    try {
      const response = await api.get('/users/me')
      user.value = response.data
      return user.value
    } catch (error) {
      console.error('Erreur lors de la récupération du profil:', error)
      return null
    }
  }

  async function fetchSalons() {
    try {
      loadingSalons.value = true
      const response = await api.get('/salons')
      salons.value = response.data

      // Valider le salon sélectionné
      if (currentSalonId.value) {
        const exists = salons.value.some(s => s.id === currentSalonId.value)
        if (!exists && salons.value.length > 0) {
          // Le salon sélectionné n'existe plus, prendre le premier
          setCurrentSalon(salons.value[0].id)
        }
      } else if (salons.value.length > 0) {
        // Pas de salon sélectionné, prendre le premier automatiquement
        setCurrentSalon(salons.value[0].id)
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des salons:', error)
      salons.value = []
    } finally {
      loadingSalons.value = false
    }
  }

  function setCurrentSalon(salonId: string) {
    // Vérifier que le salon existe
    const exists = salons.value.some(s => s.id === salonId)
    if (!exists && salons.value.length > 0) {
      salonId = salons.value[0].id
    }
    
    currentSalonId.value = salonId
    localStorage.setItem('currentSalonId', salonId)
  }

  async function createSalon(data: { name: string; phone: string; address?: string }) {
    try {
      const response = await api.post('/salons', data)
      const newSalon = response.data
      
      // Ajouter le nouveau salon à la liste
      salons.value.push(newSalon)
      
      // Sélectionner le nouveau salon
      setCurrentSalon(newSalon.id)
      
      return { success: true, salon: newSalon }
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Erreur lors de la création'
      }
    }
  }

  function logout() {
    token.value = null
    user.value = null
    salons.value = []
    currentSalonId.value = null
    initialized.value = false
    localStorage.removeItem('token')
    localStorage.removeItem('currentSalonId')
  }

  // Initialiser l'utilisateur si un token existe
  async function initAuth() {
    if (initialized.value) return
    
    if (token.value) {
      try {
        // Récupérer le profil utilisateur
        await fetchMe()
        
        // Pour les OWNER, récupérer les salons
        if (user.value?.role === 'OWNER') {
          await fetchSalons()
        }
        
        initialized.value = true
      } catch {
        logout()
      }
    }
  }

  // Watcher pour synchroniser currentSalonId avec localStorage
  watch(currentSalonId, (newId) => {
    if (newId) {
      localStorage.setItem('currentSalonId', newId)
    } else {
      localStorage.removeItem('currentSalonId')
    }
  })

  return {
    // State
    token,
    user,
    salons,
    currentSalonId,
    loadingSalons,
    initialized,
    // Getters
    isAuthenticated,
    isAdmin,
    isOwner,
    currentSalon,
    hasSalons,
    hasMultipleSalons,
    needsSalonSelection,
    hasReachedSalonLimit,
    // Actions
    login,
    logout,
    fetchMe,
    fetchSalons,
    setCurrentSalon,
    createSalon,
    initAuth,
  }
})
