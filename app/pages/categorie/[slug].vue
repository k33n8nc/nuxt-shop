<script setup lang="ts">
const route = useRoute()
const { getCategoryBySlug } = useCatalog()

const slug = computed(() => String(route.params.slug || ''))
const { data: category } = await useAsyncData(
  () => `category-${slug.value}`,
  () => getCategoryBySlug(slug.value),
)

if (!category.value) {
  throw createError({ statusCode: 404, statusMessage: 'Categorie niet gevonden' })
}

useHead(() => ({
  title: `${category.value?.name} — SchoenPlein`,
}))
</script>

<template>
  <ShopArchiveView
    v-if="category"
    :title="category.name"
    :subtitle="category.description"
    :locked-category="category.slug"
  >
    <template #breadcrumbs>
      <nav aria-label="Breadcrumb" class="text-xs text-gray-500">
        <ol class="flex items-center gap-1.5">
          <li><NuxtLink to="/" class="hover:text-gray-900">Home</NuxtLink></li>
          <li aria-hidden="true">/</li>
          <li><NuxtLink to="/schoenen" class="hover:text-gray-900">Schoenen</NuxtLink></li>
          <li aria-hidden="true">/</li>
          <li class="font-medium text-gray-900">{{ category.name }}</li>
        </ol>
      </nav>
    </template>
  </ShopArchiveView>
</template>
