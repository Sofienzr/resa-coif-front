<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center p-6">
    <div class="text-center">
      <div class="text-8xl font-bold text-gray-200">404</div>
      <h1 class="text-2xl font-bold text-gray-900 mt-4">Page introuvable</h1>
      <p class="text-gray-500 mt-2">La page que vous cherchez n'existe pas.</p>
      <button @click="router.push('/')" class="btn-primary mt-6">
        Retour à l'accueil
      </button>
    </div>
  </div>
</template>

