<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()
const mobileMenuOpen = ref(false)

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: 'chart' },
  { name: 'Propriétaires', href: '/admin/users', icon: 'users' },
  { name: 'Salons', href: '/admin/salons', icon: 'building' },
]

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen bg-slate-900">
    <!-- Sidebar Desktop -->
    <div class="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
      <div class="flex flex-col flex-grow bg-slate-800 border-r border-slate-700">
        <!-- Logo -->
        <div class="flex items-center h-16 px-4 bg-slate-900">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
              <span class="text-slate-900 font-bold text-sm">R</span>
            </div>
            <span class="text-white font-semibold">Resa Admin</span>
          </div>
          <span class="ml-2 px-2 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 rounded">
            ADMIN
          </span>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 px-3 py-4 space-y-1">
          <router-link
            v-for="item in navigation"
            :key="item.name"
            :to="item.href"
            class="flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors"
            :class="[
              $route.path === item.href
                ? 'bg-amber-500/10 text-amber-400'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            ]"
          >
            <!-- Icons -->
            <svg v-if="item.icon === 'chart'" class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <svg v-if="item.icon === 'users'" class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
            <svg v-if="item.icon === 'building'" class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            {{ item.name }}
          </router-link>
        </nav>

        <!-- User -->
        <div class="p-4 border-t border-slate-700">
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <div class="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
                <span class="text-sm font-medium text-white">
                  {{ authStore.user?.email?.charAt(0).toUpperCase() }}
                </span>
              </div>
              <div class="ml-3">
                <p class="text-sm font-medium text-white truncate max-w-[120px]">
                  {{ authStore.user?.email }}
                </p>
                <p class="text-xs text-amber-400">Super Admin</p>
              </div>
            </div>
            <button
              @click="handleLogout"
              class="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700"
              title="Déconnexion"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile Header -->
    <div class="lg:hidden sticky top-0 z-10 bg-slate-800 border-b border-slate-700">
      <div class="flex items-center justify-between h-16 px-4">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <span class="text-slate-900 font-bold text-sm">R</span>
          </div>
          <span class="text-white font-semibold">Resa Admin</span>
        </div>
        <button
          @click="mobileMenuOpen = !mobileMenuOpen"
          class="p-2 text-slate-400 hover:text-white rounded-lg"
        >
          <svg v-if="!mobileMenuOpen" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Mobile Menu -->
      <div v-if="mobileMenuOpen" class="px-4 pb-4 space-y-1">
        <router-link
          v-for="item in navigation"
          :key="item.name"
          :to="item.href"
          @click="mobileMenuOpen = false"
          class="flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors"
          :class="[
            $route.path === item.href
              ? 'bg-amber-500/10 text-amber-400'
              : 'text-slate-300 hover:bg-slate-700 hover:text-white'
          ]"
        >
          {{ item.name }}
        </router-link>
        <button
          @click="handleLogout"
          class="w-full flex items-center px-3 py-2.5 text-sm font-medium text-red-400 hover:bg-slate-700 rounded-lg"
        >
          Déconnexion
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div class="lg:pl-64">
      <main class="p-4 lg:p-8">
        <slot />
      </main>
    </div>
  </div>
</template>

