<script setup lang="ts">
import type { Brand } from '#shared/types/shop'
import { Search } from 'lucide-vue-next'

const { loadAllBrands, getBrandCounts } = useCatalog()
const filterText = ref('')

const { data: brandData } = await useAsyncData('brands-directory-page', async () => {
  const [brands, counts] = await Promise.all([loadAllBrands(), getBrandCounts()])
  return { brands, counts }
})

const brands = computed(() => brandData.value?.brands ?? [])
const counts = computed(() => brandData.value?.counts ?? {})

const filteredBrands = computed(() => {
  const q = filterText.value.trim().toLowerCase()
  if (!q) return brands.value
  return brands.value.filter(
    (b) => b.name.toLowerCase().includes(q) || b.country.toLowerCase().includes(q),
  )
})

const groupedBrands = computed(() => {
  const groups: Record<string, Brand[]> = {}
  for (const brand of filteredBrands.value) {
    const firstChar = brand.name.charAt(0).toUpperCase()
    const letter = /[A-Z]/.test(firstChar) ? firstChar : '#'
    if (!groups[letter]) groups[letter] = []
    groups[letter].push(brand)
  }
  return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b))
})

useHead({
  title: 'Alle merken A–Z — SchoenPlein',
})
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" class="text-xs text-gray-500">
      <ol class="flex items-center gap-1.5">
        <li><NuxtLink to="/" class="hover:text-gray-900">Home</NuxtLink></li>
        <li aria-hidden="true">/</li>
        <li class="font-medium text-gray-900">Merken</li>
      </ol>
    </nav>

    <div class="mt-2 flex flex-col gap-4 border-b border-gray-200 pb-6 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Alle merken A–Z ({{ brands.length }})
        </h1>
        <p class="mt-1.5 text-sm text-gray-600">
          Kies een merk om direct alle beschikbare schoenen te bekijken.
        </p>
      </div>

      <div class="w-full md:w-72">
        <label for="brand-directory-search" class="sr-only">Filter merken</label>
        <div class="relative">
          <Search
            class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            id="brand-directory-search"
            v-model="filterText"
            type="search"
            placeholder="Filter op merknaam..."
            class="h-10 w-full rounded-md border border-gray-300 bg-white pl-9 pr-3 text-sm"
          >
        </div>
      </div>
    </div>

    <!-- Snelle letter-navigatie -->
    <div v-if="groupedBrands.length > 0" class="mt-4 flex flex-wrap gap-1.5">
      <a
        v-for="[letter] in groupedBrands"
        :key="letter"
        :href="`#merk-${letter}`"
        class="inline-flex h-8 w-8 items-center justify-center rounded border border-gray-200 text-xs font-semibold text-gray-700 hover:border-gray-900 hover:bg-gray-50"
      >
        {{ letter }}
      </a>
    </div>

    <!-- Groepen per letter -->
    <div v-if="groupedBrands.length > 0" class="mt-8 space-y-10">
      <section
        v-for="[letter, list] in groupedBrands"
        :id="`merk-${letter}`"
        :key="letter"
        class="scroll-mt-24"
      >
        <h2 class="border-b border-gray-200 pb-2 text-lg font-bold text-gray-900">
          {{ letter }}
        </h2>
        <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <NuxtLink
            v-for="brand in list"
            :key="brand.slug"
            :to="`/merken/${brand.slug}`"
            class="group rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:border-gray-900"
          >
            <div class="flex items-baseline justify-between gap-2">
              <h3 class="text-base font-semibold text-gray-900 group-hover:text-blue-700">
                {{ brand.name }}
              </h3>
              <span class="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                {{ counts[brand.slug] || 0 }} {{ (counts[brand.slug] || 0) === 1 ? 'model' : 'modellen' }}
              </span>
            </div>
            <p v-if="brand.country" class="mt-0.5 text-xs text-gray-500">{{ brand.country }}</p>
            <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-gray-600">
              {{ brand.description }}
            </p>
          </NuxtLink>
        </div>
      </section>
    </div>

    <div v-else class="mt-8 rounded-lg border border-dashed border-gray-300 p-10 text-center">
      <p class="text-sm font-medium text-gray-900">Geen merk gevonden voor "{{ filterText }}"</p>
      <button
        type="button"
        class="mt-3 text-sm font-medium text-blue-700 hover:underline"
        @click="filterText = ''"
      >
        Wis zoekfilter
      </button>
    </div>
  </div>
</template>
