<script setup lang="ts">
import { GENDER_LABELS } from '~/composables/useCatalog'
import type { ShoeGender } from '#shared/types/shop'

const route = useRoute()

const pageTitle = computed(() => {
  const gender = route.query.gender
  if (typeof gender === 'string' && gender in GENDER_LABELS) {
    return `${GENDER_LABELS[gender as ShoeGender]}schoenen`
  }
  if (typeof route.query.q === 'string' && route.query.q.trim()) {
    return `Zoekresultaten voor "${route.query.q.trim()}"`
  }
  return 'Alle schoenen'
})

useHead(() => ({
  title: `${pageTitle.value} — SchoenPlein`,
}))
</script>

<template>
  <ShopArchiveView
    :title="pageTitle"
    subtitle="Filter eenvoudig op merk, categorie, doelgroep of maat. Elk paar is voorzien van een uniek artikelnummer."
  >
    <template #breadcrumbs>
      <nav aria-label="Breadcrumb" class="text-xs text-gray-500">
        <ol class="flex items-center gap-1.5">
          <li><NuxtLink to="/" class="hover:text-gray-900">Home</NuxtLink></li>
          <li aria-hidden="true">/</li>
          <li class="font-medium text-gray-900">{{ pageTitle }}</li>
        </ol>
      </nav>
    </template>
  </ShopArchiveView>
</template>
