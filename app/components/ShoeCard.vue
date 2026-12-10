<script setup lang="ts">
import type { ShoeItem } from '#shared/types/shop'
import { GENDER_LABELS, formatPrice } from '~/composables/useCatalog'

defineProps<{
  shoe: ShoeItem
}>()
</script>

<template>
  <article
    class="group flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white transition-colors hover:border-gray-400"
  >
    <NuxtLink :to="`/schoenen/${shoe.slug}`" class="relative block aspect-[4/3] overflow-hidden bg-gray-100">
      <img
        :src="shoe.images[0]?.url"
        :alt="shoe.images[0]?.alt"
        loading="lazy"
        width="720"
        height="540"
        class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      >

      <!-- Badges -->
      <div class="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
        <span
          v-if="shoe.isNew"
          class="rounded bg-gray-900 px-2 py-0.5 text-[11px] font-medium text-white"
        >
          Nieuw
        </span>
        <span
          v-if="shoe.originalPrice && shoe.originalPrice > shoe.price"
          class="rounded bg-blue-700 px-2 py-0.5 text-[11px] font-medium text-white"
        >
          Actie
        </span>
      </div>

      <!-- Unieke ID tag -->
      <span
        class="absolute bottom-2 right-2 rounded bg-white/95 px-2 py-0.5 font-mono text-[11px] font-medium text-gray-700 shadow-xs ring-1 ring-gray-200"
      >
        {{ shoe.sku }}
      </span>
    </NuxtLink>

    <div class="flex flex-1 flex-col p-3.5 sm:p-4">
      <div class="flex items-center justify-between gap-2 text-xs text-gray-500">
        <NuxtLink :to="`/merken/${shoe.brand.slug}`" class="font-medium text-gray-700 hover:underline">
          {{ shoe.brand.name }}
        </NuxtLink>
        <span>{{ GENDER_LABELS[shoe.gender] }}</span>
      </div>

      <h3 class="mt-1 text-sm font-semibold text-gray-900 sm:text-base">
        <NuxtLink :to="`/schoenen/${shoe.slug}`" class="hover:text-blue-700">
          {{ shoe.name }}
        </NuxtLink>
      </h3>

      <p class="mt-0.5 text-xs text-gray-500">{{ shoe.category.name }} · {{ shoe.color }}</p>

      <div class="mt-auto flex items-baseline justify-between gap-2 pt-3">
        <div class="flex items-baseline gap-2">
          <span class="text-base font-bold text-gray-900">{{ formatPrice(shoe.price) }}</span>
          <span
            v-if="shoe.originalPrice && shoe.originalPrice > shoe.price"
            class="text-xs text-gray-400 line-through"
          >
            {{ formatPrice(shoe.originalPrice) }}
          </span>
        </div>
        <span class="text-xs text-gray-500">
          EU {{ shoe.sizes[0] }}–{{ shoe.sizes[shoe.sizes.length - 1] }}
        </span>
      </div>
    </div>
  </article>
</template>
