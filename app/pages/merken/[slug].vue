<script setup lang="ts">
const route = useRoute()
const { getBrandBySlug } = useCatalog()

const slug = computed(() => String(route.params.slug || ''))
const { data: brand } = await useAsyncData(() => `brand-${slug.value}`, () => getBrandBySlug(slug.value))

if (!brand.value) {
  throw createError({ statusCode: 404, statusMessage: 'Merk niet gevonden' })
}

useHead(() => ({
  title: `${brand.value?.name} schoenen — SchoenPlein`,
}))
</script>

<template>
  <ShopArchiveView
    v-if="brand"
    :title="`${brand.name} schoenen`"
    :subtitle="brand.description"
    :locked-brand="brand.slug"
  >
    <template #breadcrumbs>
      <nav aria-label="Breadcrumb" class="text-xs text-gray-500">
        <ol class="flex items-center gap-1.5">
          <li><NuxtLink to="/" class="hover:text-gray-900">Home</NuxtLink></li>
          <li aria-hidden="true">/</li>
          <li><NuxtLink to="/merken" class="hover:text-gray-900">Merken</NuxtLink></li>
          <li aria-hidden="true">/</li>
          <li class="font-medium text-gray-900">{{ brand.name }}</li>
        </ol>
      </nav>
    </template>
  </ShopArchiveView>
</template>
