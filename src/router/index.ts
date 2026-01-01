import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // ============ ROUTES PUBLIQUES ============
    {
      path: '/',
      name: 'home',
      component: () => import('@/pages/public/HomePage.vue'),
      meta: { public: true },
    },
    {
      path: '/salon/:slug',
      name: 'salon',
      component: () => import('@/pages/public/SalonPage.vue'),
      meta: { public: true },
    },
    {
      path: '/salon/:slug/book',
      name: 'booking',
      component: () => import('@/pages/public/BookingPage.vue'),
      meta: { public: true },
    },
    {
      path: '/booking/confirmation/:id',
      name: 'confirmation',
      component: () => import('@/pages/public/ConfirmationPage.vue'),
      meta: { public: true },
    },

    // ============ ROUTES AUTH ============
    {
      path: '/login',
      name: 'login',
      component: () => import('@/pages/dashboard/LoginPage.vue'),
      meta: { public: true },
    },

    // ============ ROUTES ADMIN (Super Admin) ============
    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/pages/admin/AdminDashboard.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/admin/users',
      name: 'admin-users',
      component: () => import('@/pages/admin/AdminUsersPage.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/admin/salons',
      name: 'admin-salons',
      component: () => import('@/pages/admin/AdminSalonsPage.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },

    // ============ ROUTES OWNER (Dashboard propriétaire) ============
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/pages/dashboard/DashboardPage.vue'),
      meta: { requiresAuth: true, requiresOwner: true },
    },
    {
      path: '/dashboard/services',
      name: 'dashboard-services',
      component: () => import('@/pages/dashboard/ServicesPage.vue'),
      meta: { requiresAuth: true, requiresOwner: true },
    },
    {
      path: '/dashboard/staff',
      name: 'dashboard-staff',
      component: () => import('@/pages/dashboard/StaffPage.vue'),
      meta: { requiresAuth: true, requiresOwner: true },
    },
    {
      path: '/dashboard/stats',
      name: 'dashboard-stats',
      component: () => import('@/pages/dashboard/StatsPage.vue'),
      meta: { requiresAuth: true, requiresOwner: true },
    },
    {
      path: '/dashboard/hours',
      name: 'dashboard-hours',
      component: () => import('@/pages/dashboard/WorkingHoursPage.vue'),
      meta: { requiresAuth: true, requiresOwner: true },
    },
    {
      path: '/dashboard/salons/new',
      name: 'dashboard-new-salon',
      component: () => import('@/pages/dashboard/NewSalonPage.vue'),
      meta: { requiresAuth: true, requiresOwner: true },
    },

    // ============ 404 ============
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/NotFound.vue'),
    },
  ],
})

// Navigation guard pour l'authentification et les rôles
router.beforeEach(async (to, _from, next) => {
  const authStore = useAuthStore()

  // Initialiser l'auth si nécessaire
  if (authStore.isAuthenticated && !authStore.initialized) {
    await authStore.initAuth()
  }

  // Route nécessitant authentification
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }

  // Route admin mais utilisateur pas admin
  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return next({ name: authStore.isOwner ? 'dashboard' : 'login' })
  }

  // Route owner mais utilisateur pas owner
  if (to.meta.requiresOwner && !authStore.isOwner) {
    return next({ name: authStore.isAdmin ? 'admin' : 'login' })
  }

  // Redirection depuis login si déjà connecté
  if (to.name === 'login' && authStore.isAuthenticated) {
    return next({ name: authStore.isAdmin ? 'admin' : 'dashboard' })
  }

  next()
})

export default router

