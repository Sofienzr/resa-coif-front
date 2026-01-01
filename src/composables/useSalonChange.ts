import { onMounted, onUnmounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'

/**
 * Composable pour gérer les changements de salon
 * Appelle le callback quand le salon actif change
 */
export function useSalonChange(callback: () => void) {
  const authStore = useAuthStore()

  // Écouter les changements via le store
  const stopWatch = watch(
    () => authStore.currentSalonId,
    (newId, oldId) => {
      if (newId && newId !== oldId) {
        callback()
      }
    }
  )

  // Écouter l'événement personnalisé (pour compatibilité)
  const handleSalonChanged = () => {
    callback()
  }

  onMounted(() => {
    window.addEventListener('salon-changed', handleSalonChanged)
  })

  onUnmounted(() => {
    window.removeEventListener('salon-changed', handleSalonChanged)
    stopWatch()
  })
}

