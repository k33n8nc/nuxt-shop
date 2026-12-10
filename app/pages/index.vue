<script setup lang="ts">
import { ArrowRight, CheckCircle2, Search, Tag } from 'lucide-vue-next'

const router = useRouter()
const { loadAllBrands, loadAllCategories, loadAllShoes, getBrandCounts, getCategoryCounts } = useCatalog()

const heroSearch = ref('')

const { data: homeData } = await useAsyncData('home-page-data', async () => {
  const [brands, categories, shoes, brandCounts, categoryCounts] = await Promise.all([
    loadAllBrands(),
    loadAllCategories(),
    loadAllShoes(),
    getBrandCounts(),
    getCategoryCounts(),
  ])
  return {
    brands,
    featuredBrands: brands.filter((b) => b.featured),
    categories,
    featuredShoes: shoes.filter((s) => s.featured).slice(0, 8),
    totalShoes: shoes.length,
    brandCounts,
    categoryCounts,
  }
})

function handleHeroSearch() {
  const q = heroSearch.value.trim()
  router.push({ path: '/schoenen', query: q ? { q } : undefined })
}

useHead({
  title: 'SchoenPlein — Schoenen van alle topmerken',
})
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="border-b border-gray-200 bg-gray-50">
      <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div class="max-w-3xl">
          <p class="text-xs font-semibold tracking-wider text-blue-700 uppercase">
            {{ homeData?.brands.length || 0 }} merken · {{ homeData?.totalShoes || 0 }} modellen
          </p>
          <h1 class="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Schoenen van veel merken, overzichtelijk op één plek.
          </h1>
          <p class="mt-3 text-base leading-relaxed text-gray-600">
            Vind eenvoudig het juiste paar via het mega menu, merkoverzicht of artikelnummer. Selecteer je maat en
            plaats je bestelling zonder directe betaling.
          </p>

          <!-- Direct zoeken -->
          <form role="search" class="mt-6 flex max-w-xl flex-col gap-2 sm:flex-row" @submit.prevent="handleHeroSearch">
            <label for="hero-search" class="sr-only">Zoek op merk, schoen of artikel-ID</label>
            <div class="relative flex-1">
              <Search
                class="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                aria-hidden="true"
              />
              <input
                id="hero-search"
                v-model="heroSearch"
                type="search"
                placeholder="Zoek bijv. Nike, Boots, maat of SP-NKE-001..."
                class="h-11 w-full rounded-md border border-gray-300 bg-white pl-10 pr-4 text-sm text-gray-900"
              >
            </div>
            <button
              type="submit"
              class="h-11 rounded-md bg-gray-900 px-5 text-sm font-medium text-white hover:bg-gray-800"
            >
              Zoeken
            </button>
          </form>

          <!-- Snelle knoppen -->
          <div class="mt-5 flex flex-wrap gap-3 text-sm">
            <NuxtLink
              to="/schoenen"
              class="inline-flex items-center gap-1.5 font-semibold text-gray-900 underline underline-offset-4 hover:text-blue-700"
            >
              <span>Bekijk alle schoenen</span>
              <ArrowRight class="h-4 w-4" aria-hidden="true" />
            </NuxtLink>
            <NuxtLink
              to="/merken"
              class="inline-flex items-center gap-1.5 font-medium text-gray-700 hover:text-gray-900"
            >
              <span>Blader op merk (A–Z)</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Categorieën -->
    <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="categories-heading">
      <div class="flex items-end justify-between gap-4">
        <div>
          <h2 id="categories-heading" class="text-xl font-bold text-gray-900">Categorieën</h2>
          <p class="mt-1 text-sm text-gray-600">Kies direct het type schoen dat je zoekt.</p>
        </div>
        <NuxtLink to="/schoenen" class="text-sm font-medium text-blue-700 hover:underline">
          Alles bekijken →
        </NuxtLink>
      </div>

      <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <NuxtLink
          v-for="cat in homeData?.categories || []"
          :key="cat.slug"
          :to="`/categorie/${cat.slug}`"
          class="group flex flex-col justify-between rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:border-gray-900"
        >
          <div>
            <p class="font-semibold text-gray-900 group-hover:text-blue-700">{{ cat.name }}</p>
            <p class="mt-1 line-clamp-2 text-xs text-gray-500">{{ cat.description }}</p>
          </div>
          <p class="mt-3 text-xs font-medium text-gray-500">
            {{ homeData?.categoryCounts[cat.slug] || 0 }} modellen
          </p>
        </NuxtLink>
      </div>
    </section>

    <!-- Uitgelichte schoenen -->
    <section class="border-y border-gray-100 bg-gray-50/70 py-12" aria-labelledby="featured-shoes-heading">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex items-end justify-between gap-4">
          <div>
            <h2 id="featured-shoes-heading" class="text-xl font-bold text-gray-900">Uitgelichte schoenen</h2>
            <p class="mt-1 text-sm text-gray-600">Een greep uit de nieuwste modellen met uniek artikelnummer.</p>
          </div>
          <NuxtLink to="/schoenen" class="text-sm font-medium text-blue-700 hover:underline">
            Alle schoenen →
          </NuxtLink>
        </div>

        <div class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <ShoeCard v-for="shoe in homeData?.featuredShoes || []" :key="shoe.id" :shoe="shoe" />
        </div>
      </div>
    </section>

    <!-- Merkenoverzicht -->
    <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="brands-heading">
      <div class="flex items-end justify-between gap-4">
        <div>
          <h2 id="brands-heading" class="text-xl font-bold text-gray-900">Onze merken</h2>
          <p class="mt-1 text-sm text-gray-600">
            Van sneakers tot nette schoenen: blader eenvoudig door {{ homeData?.brands.length || 0 }} merken.
          </p>
        </div>
        <NuxtLink to="/merken" class="text-sm font-medium text-blue-700 hover:underline">
          Alle merken A–Z →
        </NuxtLink>
      </div>

      <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        <NuxtLink
          v-for="brand in homeData?.brands || []"
          :key="brand.slug"
          :to="`/merken/${brand.slug}`"
          class="flex flex-col items-center justify-center rounded-lg border border-gray-200 bg-white px-3 py-4 text-center transition-colors hover:border-gray-900 hover:bg-gray-50"
        >
          <span class="text-sm font-semibold text-gray-900">{{ brand.name }}</span>
          <span class="mt-0.5 text-xs text-gray-500">
            {{ homeData?.brandCounts[brand.slug] || 0 }} items
          </span>
        </NuxtLink>
      </div>
    </section>

    <!-- Hoe werkt het -->
    <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" aria-labelledby="how-it-works-heading">
      <div class="rounded-xl border border-gray-200 bg-gray-50 p-6 sm:p-8">
        <h2 id="how-it-works-heading" class="text-lg font-bold text-gray-900">Zo werkt bestellen bij SchoenPlein</h2>
        <div class="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div class="flex gap-3">
            <Tag class="mt-0.5 h-5 w-5 shrink-0 text-gray-900" aria-hidden="true" />
            <div>
              <h3 class="text-sm font-semibold text-gray-900">1. Elk item heeft een uniek ID</h3>
              <p class="mt-1 text-sm text-gray-600">
                Op elke productkaart en detailpagina staat het unieke artikelnummer (bijv. <code>SP-NKE-001</code>).
              </p>
            </div>
          </div>

          <div class="flex gap-3">
            <CheckCircle2 class="mt-0.5 h-5 w-5 shrink-0 text-gray-900" aria-hidden="true" />
            <div>
              <h3 class="text-sm font-semibold text-gray-900">2. Kies je maat & winkelwagen</h3>
              <p class="mt-1 text-sm text-gray-600">
                Voeg één of meerdere schoenen toe aan je winkelwagen, precies zoals bij een standaard webshop.
              </p>
            </div>
          </div>

          <div class="flex gap-3">
            <ArrowRight class="mt-0.5 h-5 w-5 shrink-0 text-gray-900" aria-hidden="true" />
            <div>
              <h3 class="text-sm font-semibold text-gray-900">3. Afrekenen zonder betaling</h3>
              <p class="mt-1 text-sm text-gray-600">
                Vul alleen je e-mailadres en bezorgadres in. Er is geen betaalkoppeling nodig om je bestelling te
                versturen.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
