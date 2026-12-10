<script setup lang="ts">
const config = useRuntimeConfig()
const { isStrapiEnabled, loadAllCategories, loadAllBrands } = useCatalog()

const { data: footerData } = await useAsyncData('site-footer-data', async () => {
  const [categories, brands] = await Promise.all([loadAllCategories(), loadAllBrands()])
  return {
    categories,
    topBrands: brands.filter((b) => b.featured).slice(0, 6),
  }
})
</script>

<template>
  <footer class="mt-16 border-t border-gray-200 bg-gray-50">
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <!-- Over -->
        <div>
          <p class="text-base font-bold text-gray-900">{{ config.public.siteName }}</p>
          <p class="mt-2 text-sm leading-relaxed text-gray-600">
            Overzichtelijke schoenenwebshop met een groot merkenaanbod. Elk artikel heeft een eigen uniek ID en kan
            zonder directe betaling worden aangevraagd.
          </p>
          <p class="mt-3 inline-flex items-center gap-1.5 rounded bg-white px-2.5 py-1 text-xs text-gray-600 ring-1 ring-gray-200">
            <span
              class="h-2 w-2 rounded-full"
              :class="isStrapiEnabled ? 'bg-emerald-500' : 'bg-amber-400'"
              aria-hidden="true"
            />
            <span>{{ isStrapiEnabled ? 'Strapi CMS actief' : 'Demo-modus (Strapi-ready)' }}</span>
          </p>
        </div>

        <!-- Categorieën -->
        <div>
          <h2 class="text-xs font-semibold tracking-wider text-gray-500 uppercase">Categorieën</h2>
          <ul class="mt-3 space-y-2 text-sm">
            <li v-for="cat in footerData?.categories || []" :key="cat.slug">
              <NuxtLink :to="`/categorie/${cat.slug}`" class="text-gray-700 hover:text-gray-900 hover:underline">
                {{ cat.name }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Populaire merken -->
        <div>
          <h2 class="text-xs font-semibold tracking-wider text-gray-500 uppercase">Populaire merken</h2>
          <ul class="mt-3 space-y-2 text-sm">
            <li v-for="brand in footerData?.topBrands || []" :key="brand.slug">
              <NuxtLink :to="`/merken/${brand.slug}`" class="text-gray-700 hover:text-gray-900 hover:underline">
                {{ brand.name }}
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/merken" class="font-medium text-blue-700 hover:underline">
                Alle merken A–Z →
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Bestellen -->
        <div>
          <h2 class="text-xs font-semibold tracking-wider text-gray-500 uppercase">Bestellen</h2>
          <ul class="mt-3 space-y-2 text-sm">
            <li>
              <NuxtLink to="/schoenen" class="text-gray-700 hover:text-gray-900 hover:underline">
                Alle schoenen
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/winkelwagen" class="text-gray-700 hover:text-gray-900 hover:underline">
                Winkelwagen
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/afrekenen" class="text-gray-700 hover:text-gray-900 hover:underline">
                Bestelformulier (geen betaling)
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-10 border-t border-gray-200 pt-6 text-xs text-gray-500 sm:flex sm:items-center sm:justify-between">
        <p>&copy; {{ new Date().getFullYear() }} {{ config.public.siteName }}. Alle rechten voorbehouden.</p>
        <p class="mt-2 sm:mt-0">Gebouwd met Nuxt · Voorbereid op Strapi CMS</p>
      </div>
    </div>
  </footer>
</template>
