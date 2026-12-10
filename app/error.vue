<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

const handleClear = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
    <p class="font-mono text-sm font-semibold text-gray-500">{{ error.statusCode || 404 }}</p>
    <h1 class="mt-2 text-2xl font-bold text-gray-900">
      {{ error.statusMessage || 'Pagina niet gevonden' }}
    </h1>
    <p class="mt-2 max-w-md text-sm text-gray-600">
      De opgevraagde schoen, categorie of pagina bestaat niet (meer). Gebruik de knoppen hieronder om verder te
      zoeken.
    </p>
    <div class="mt-6 flex gap-3">
      <button
        type="button"
        class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        @click="handleClear"
      >
        Naar home
      </button>
      <NuxtLink
        to="/schoenen"
        class="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
      >
        Alle schoenen
      </NuxtLink>
    </div>
  </div>
</template>
