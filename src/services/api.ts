import axios from 'axios'

// Créer l'instance Axios
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si erreur 401, déconnecter l'utilisateur
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('currentSalonId')
      
      // Rediriger vers login si pas déjà sur une page publique
      if (!window.location.pathname.startsWith('/salon') && 
          !window.location.pathname.startsWith('/booking')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api

// ============ API PUBLIQUES ============

export const publicApi = {
  // Lister tous les salons (page d'accueil)
  getAllSalons: () => api.get('/public/salons'),

  // Récupérer un salon par slug (inclut workingHours)
  getSalon: (slug: string) => api.get(`/public/salons/${slug}`),

  // Récupérer les services d'un salon
  getSalonServices: (slug: string) => api.get(`/public/salons/${slug}/services`),

  // Récupérer les horaires d'ouverture d'un salon
  getWorkingHours: (slug: string) => api.get(`/public/salons/${slug}/working-hours`),

  // Vérifier la disponibilité (inclut isClosed, openTime, closeTime)
  getAvailability: (params: {
    salonId: string
    serviceId: string
    date: string
    staffId?: string
  }) => api.get('/public/availability', { params }),

  // Créer un rendez-vous
  createAppointment: (data: {
    salonId: string
    serviceId: string
    staffId?: string
    clientName: string
    clientPhone: string
    startTime: string
  }) => api.post('/public/appointments', data),

  // Récupérer un rendez-vous
  getAppointment: (id: string) => api.get(`/public/appointments/${id}`),

  // Annuler un rendez-vous
  cancelAppointment: (id: string) => api.post(`/public/appointments/${id}/cancel`),
}

// ============ API DASHBOARD ============

export const dashboardApi = {
  // Récupérer les rendez-vous
  getAppointments: (salonId: string, params?: { date?: string; status?: string }) =>
    api.get('/dashboard/appointments', { params: { salonId, ...params } }),

  // Mettre à jour le statut d'un RDV
  updateAppointmentStatus: (id: string, status: string) =>
    api.patch(`/appointments/${id}/status`, { status }),
}

// ============ API SERVICES ============

export const servicesApi = {
  // Récupérer les services d'un salon
  getAll: (salonId: string) => api.get(`/services/salon/${salonId}`),

  // Créer un service
  create: (data: { salonId: string; name: string; duration: number; price: number }) =>
    api.post('/services', data),

  // Mettre à jour un service
  update: (id: string, data: { name?: string; duration?: number; price?: number; active?: boolean }) =>
    api.patch(`/services/${id}`, data),

  // Supprimer (désactiver) un service
  delete: (id: string) => api.delete(`/services/${id}`),
}

// ============ API STAFF ============

export const staffApi = {
  // Récupérer le staff d'un salon
  getAll: (salonId: string) => api.get(`/staff/salon/${salonId}`),

  // Créer un membre du staff
  create: (data: { salonId: string; name: string }) => api.post('/staff', data),

  // Mettre à jour un membre du staff
  update: (id: string, data: { name?: string; active?: boolean }) =>
    api.patch(`/staff/${id}`, data),

  // Supprimer (désactiver) un membre du staff
  delete: (id: string) => api.delete(`/staff/${id}`),
}

// ============ API STATS ============

export const statsApi = {
  // Récupérer les stats no-show
  getNoShowStats: (salonId: string, params?: { month?: number; year?: number }) =>
    api.get('/stats/no-shows', { params: { salonId, ...params } }),

  // Récupérer les stats dashboard
  getDashboardStats: (salonId: string) =>
    api.get('/stats/dashboard', { params: { salonId } }),
}

// ============ API WORKING HOURS ============

export const workingHoursApi = {
  // Récupérer les horaires d'un salon
  getAll: (salonId: string) => api.get(`/salons/${salonId}/working-hours`),

  // Mettre à jour les horaires
  update: (salonId: string, hours: {
    dayOfWeek: number
    openTime: string
    closeTime: string
    isClosed: boolean
  }[]) => api.put(`/salons/${salonId}/working-hours`, { hours }),
}

// ============ API ADMIN (Super Admin uniquement) ============

export const adminApi = {
  // Stats de la plateforme
  getStats: () => api.get('/admin/stats'),

  // Liste des utilisateurs (owners)
  getUsers: () => api.get('/admin/users'),

  // Créer un propriétaire
  createUser: (data: { email: string; password: string }) =>
    api.post('/admin/users', data),

  // Activer/Désactiver un utilisateur
  updateUserStatus: (userId: string, active: boolean) =>
    api.patch(`/admin/users/${userId}/status`, { active }),

  // Liste des salons
  getSalons: () => api.get('/admin/salons'),

  // Activer/Désactiver un salon
  updateSalonStatus: (salonId: string, active: boolean) =>
    api.patch(`/admin/salons/${salonId}/status`, { active }),
}

