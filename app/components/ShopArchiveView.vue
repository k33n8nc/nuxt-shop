<script setup lang="ts">
import type { ShoeGender, ShoeSortOption } from '#shared/types/shop'
import { ChevronDown, SlidersHorizontal, X } from 'lucide-vue-next'
import { GENDER_LABELS } from '~/composables/useCatalog'

const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    lockedBrand?: string
    lockedCategory?: string
  }>(),
  {
    subtitle: undefined,
    lockedBrand: undefined,
    lockedCategory: undefined,
  },
)

const route = useRoute()
const router = useRouter()
const {
  getShoes,
  loadAllBrands,
  loadAllCategories,
  getAllAvailableSizes,
  getBrandCounts,
  getCategoryCounts,
} = useCatalog()

// Filter state gesynchroniseerd met de URL query
const q = ref(typeof route.query.q === 'string' ? route.query.q : '')
const selectedBrand = ref(props.lockedBrand || (typeof route.query.brand === 'string' ? route.query.brand : ''))
const selectedCategory = ref(
  props.lockedCategory || (typeof route.query.category === 'string' ? route.query.category : ''),
)
const selectedGender = ref<ShoeGender | ''>(
  typeof route.query.gender === 'string' && ['heren', 'dames', 'unisex', 'kinderen'].includes(route.query.gender)
    ? (route.query.gender as ShoeGender)
    : '',
)
const selectedSize = ref<number | null>(
  typeof route.query.size === 'string' && !Number.isNaN(Number(route.query.size)) ? Number(route.query.size) : null,
)
const maxPrice = ref<number | null>(
  typeof route.query.maxPrice === 'string' && !Number.isNaN(Number(route.query.maxPrice))
    ? Number(route.query.maxPrice)
    : null,
)
const sort = ref<ShoeSortOption>(
  typeof route.query.sort === 'string' &&
    ['newest', 'price-asc', 'price-desc', 'brand-asc', 'name-asc'].includes(route.query.sort)
    ? (route.query.sort as ShoeSortOption)
    : 'newest',
)
const page = ref(
  typeof route.query.page === 'string' && !Number.isNaN(Number(route.query.page)) ? Number(route.query.page) : 1,
)

const brandSearch = ref('')
const isMobileFilterOpen = ref(false)
const filterDialogRef = ref<HTMLDialogElement | null>(null)
const filterSheetRef = ref<HTMLElement | null>(null)
const resultsSectionRef = ref<HTMLElement | null>(null)

// Synchroniseer terug als gebruiker via mega menu of browser history navigeert
watch(
  () => route.query,
  (newQuery) => {
    q.value = typeof newQuery.q === 'string' ? newQuery.q : ''
    selectedBrand.value = props.lockedBrand || (typeof newQuery.brand === 'string' ? newQuery.brand : '')
    selectedCategory.value = props.lockedCategory || (typeof newQuery.category === 'string' ? newQuery.category : '')
    selectedGender.value =
      typeof newQuery.gender === 'string' && ['heren', 'dames', 'unisex', 'kinderen'].includes(newQuery.gender)
        ? (newQuery.gender as ShoeGender)
        : ''
    selectedSize.value =
      typeof newQuery.size === 'string' && !Number.isNaN(Number(newQuery.size)) ? Number(newQuery.size) : null
    maxPrice.value =
      typeof newQuery.maxPrice === 'string' && !Number.isNaN(Number(newQuery.maxPrice))
        ? Number(newQuery.maxPrice)
        : null
    sort.value =
      typeof newQuery.sort === 'string' &&
      ['newest', 'price-asc', 'price-desc', 'brand-asc', 'name-asc'].includes(newQuery.sort)
        ? (newQuery.sort as ShoeSortOption)
        : 'newest'
    page.value =
      typeof newQuery.page === 'string' && !Number.isNaN(Number(newQuery.page)) ? Number(newQuery.page) : 1
  },
)

watch(isMobileFilterOpen, (open) => {
  const dialog = filterDialogRef.value
  if (!dialog) return
  if (open && !dialog.open) dialog.showModal()
  else if (!open && dialog.open) dialog.close()
})

const { data: metaData } = await useAsyncData('archive-filter-meta', async () => {
  const [brands, categories, sizes, brandCounts, categoryCounts] = await Promise.all([
    loadAllBrands(),
    loadAllCategories(),
    getAllAvailableSizes(),
    getBrandCounts(),
    getCategoryCounts(),
  ])
  return { brands, categories, sizes, brandCounts, categoryCounts }
})

const brands = computed(() => metaData.value?.brands ?? [])
const categories = computed(() => metaData.value?.categories ?? [])
const sizes = computed(() => metaData.value?.sizes ?? [])
const brandCounts = computed(() => metaData.value?.brandCounts ?? {})
const categoryCounts = computed(() => metaData.value?.categoryCounts ?? {})

const filteredBrandsList = computed(() => {
  const needle = brandSearch.value.trim().toLowerCase()
  if (!needle) return brands.value
  return brands.value.filter((b) => b.name.toLowerCase().includes(needle))
})

const { data: result, pending } = await useAsyncData(
  () =>
    `archive-shoes-${props.lockedBrand || selectedBrand.value}-${props.lockedCategory || selectedCategory.value}-${selectedGender.value}-${selectedSize.value}-${maxPrice.value}-${sort.value}-${q.value}-${page.value}`,
  () =>
    getShoes({
      q: q.value || undefined,
      brand: props.lockedBrand || selectedBrand.value || undefined,
      category: props.lockedCategory || selectedCategory.value || undefined,
      gender: selectedGender.value || undefined,
      size: selectedSize.value,
      maxPrice: maxPrice.value,
      sort: sort.value,
      page: page.value,
      pageSize: 12,
    }),
  {
    watch: [q, selectedBrand, selectedCategory, selectedGender, selectedSize, maxPrice, sort, page],
  },
)

function pushQuery(resetPage = true) {
  if (resetPage) page.value = 1
  const query: Record<string, string> = {}
  if (q.value.trim()) query.q = q.value.trim()
  if (!props.lockedBrand && selectedBrand.value) query.brand = selectedBrand.value
  if (!props.lockedCategory && selectedCategory.value) query.category = selectedCategory.value
  if (selectedGender.value) query.gender = selectedGender.value
  if (selectedSize.value) query.size = String(selectedSize.value)
  if (maxPrice.value) query.maxPrice = String(maxPrice.value)
  if (sort.value !== 'newest') query.sort = sort.value
  if (page.value > 1) query.page = String(page.value)

  router.replace({ path: route.path, query })
}

function scrollToResultsTop() {
  if (!import.meta.client) return
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const behavior: ScrollBehavior = prefersReduced ? 'instant' : 'smooth'
  if (resultsSectionRef.value) {
    resultsSectionRef.value.scrollIntoView({ behavior, block: 'start' })
  } else {
    window.scrollTo({ top: 0, behavior })
  }
}

function goToPage(nextPage: number) {
  page.value = nextPage
  pushQuery(false)
  nextTick(() => {
    scrollToResultsTop()
  })
}

function resetFilters() {
  q.value = ''
  if (!props.lockedBrand) selectedBrand.value = ''
  if (!props.lockedCategory) selectedCategory.value = ''
  selectedGender.value = ''
  selectedSize.value = null
  maxPrice.value = null
  sort.value = 'newest'
  page.value = 1
  pushQuery(true)
}

const activeFilterChips = computed(() => {
  const chips: Array<{ key: string; label: string; clear: () => void }> = []
  if (q.value.trim()) {
    chips.push({
      key: 'q',
      label: `Zoekterm: "${q.value.trim()}"`,
      clear: () => {
        q.value = ''
        pushQuery(true)
      },
    })
  }
  if (!props.lockedBrand && selectedBrand.value) {
    const b = brands.value.find((item) => item.slug === selectedBrand.value)
    chips.push({
      key: 'brand',
      label: `Merk: ${b?.name || selectedBrand.value}`,
      clear: () => {
        selectedBrand.value = ''
        pushQuery(true)
      },
    })
  }
  if (!props.lockedCategory && selectedCategory.value) {
    const c = categories.value.find((item) => item.slug === selectedCategory.value)
    chips.push({
      key: 'category',
      label: `Categorie: ${c?.name || selectedCategory.value}`,
      clear: () => {
        selectedCategory.value = ''
        pushQuery(true)
      },
    })
  }
  if (selectedGender.value) {
    chips.push({
      key: 'gender',
      label: `Doelgroep: ${GENDER_LABELS[selectedGender.value]}`,
      clear: () => {
        selectedGender.value = ''
        pushQuery(true)
      },
    })
  }
  if (selectedSize.value) {
    chips.push({
      key: 'size',
      label: `Maat: EU ${selectedSize.value}`,
      clear: () => {
        selectedSize.value = null
        pushQuery(true)
      },
    })
  }
  if (maxPrice.value) {
    chips.push({
      key: 'maxPrice',
      label: `Tot € ${maxPrice.value}`,
      clear: () => {
        maxPrice.value = null
        pushQuery(true)
      },
    })
  }
  return chips
})

function onFilterDialogClick(event: MouseEvent) {
  if (filterSheetRef.value && !filterSheetRef.value.contains(event.target as Node)) {
    isMobileFilterOpen.value = false
  }
}

const pricePresets = [
  { label: 'Alle prijzen', value: null },
  { label: 'Tot € 100', value: 100 },
  { label: 'Tot € 150', value: 150 },
  { label: 'Tot € 200', value: 200 },
]
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <!-- Pagina kop -->
    <div class="border-b border-gray-200 pb-6">
      <slot name="breadcrumbs" />
      <h1 class="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
        {{ title }}
      </h1>
      <p v-if="subtitle" class="mt-2 max-w-2xl text-sm text-gray-600">
        {{ subtitle }}
      </p>
    </div>

    <!-- Hoofdgrid: Filters (links) + Resultaten (rechts) -->
    <div class="mt-6 lg:grid lg:grid-cols-12 lg:gap-8">
      <!-- Desktop Filter Sidebar -->
      <aside aria-label="Filters" class="hidden lg:col-span-3 lg:block">
        <div class="sticky top-24 space-y-5">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-bold text-gray-900">Filters</h2>
            <button
              v-if="activeFilterChips.length > 0"
              type="button"
              class="text-xs font-medium text-blue-700 hover:underline"
              @click="resetFilters"
            >
              Alles wissen
            </button>
          </div>

          <!-- Zoek binnen selectie -->
          <div>
            <label for="sidebar-search" class="block text-xs font-semibold text-gray-600">Zoekterm of artikel-ID</label>
            <input
              id="sidebar-search"
              v-model="q"
              type="search"
              placeholder="Bijv. Nike of SP-NKE-001"
              class="mt-1.5 h-9 w-full rounded-md border border-gray-300 px-3 text-sm"
              @change="pushQuery(true)"
            >
          </div>

          <!-- Doelgroep -->
          <details class="shop-accordion border-t border-gray-200 pt-4" open>
            <summary class="flex items-center justify-between text-sm font-semibold text-gray-900">
              <span>Doelgroep</span>
              <ChevronDown class="accordion-chevron h-4 w-4 text-gray-500" aria-hidden="true" />
            </summary>
            <div class="mt-3 space-y-2 text-sm">
              <label class="flex cursor-pointer items-center gap-2 text-gray-700">
                <input
                  v-model="selectedGender"
                  type="radio"
                  name="desktop-gender"
                  value=""
                  class="h-4 w-4"
                  @change="pushQuery(true)"
                >
                <span>Alle doelgroepen</span>
              </label>
              <label
                v-for="(label, key) in GENDER_LABELS"
                :key="key"
                class="flex cursor-pointer items-center gap-2 text-gray-700"
              >
                <input
                  v-model="selectedGender"
                  type="radio"
                  name="desktop-gender"
                  :value="key"
                  class="h-4 w-4"
                  @change="pushQuery(true)"
                >
                <span>{{ label }}</span>
              </label>
            </div>
          </details>

          <!-- Categorie -->
          <details v-if="!lockedCategory" class="shop-accordion border-t border-gray-200 pt-4" open>
            <summary class="flex items-center justify-between text-sm font-semibold text-gray-900">
              <span>Categorie</span>
              <ChevronDown class="accordion-chevron h-4 w-4 text-gray-500" aria-hidden="true" />
            </summary>
            <div class="mt-3 space-y-2 text-sm">
              <label class="flex cursor-pointer items-center gap-2 text-gray-700">
                <input
                  v-model="selectedCategory"
                  type="radio"
                  name="desktop-category"
                  value=""
                  class="h-4 w-4"
                  @change="pushQuery(true)"
                >
                <span>Alle categorieën</span>
              </label>
              <label
                v-for="cat in categories"
                :key="cat.slug"
                class="flex cursor-pointer items-center justify-between gap-2 text-gray-700"
              >
                <span class="flex items-center gap-2">
                  <input
                    v-model="selectedCategory"
                    type="radio"
                    name="desktop-category"
                    :value="cat.slug"
                    class="h-4 w-4"
                    @change="pushQuery(true)"
                  >
                  <span>{{ cat.name }}</span>
                </span>
                <span class="text-xs text-gray-400">{{ categoryCounts[cat.slug] || 0 }}</span>
              </label>
            </div>
          </details>

          <!-- Merk (met zoekfilter voor veel merken) -->
          <details v-if="!lockedBrand" class="shop-accordion border-t border-gray-200 pt-4" open>
            <summary class="flex items-center justify-between text-sm font-semibold text-gray-900">
              <span>Merk ({{ brands.length }})</span>
              <ChevronDown class="accordion-chevron h-4 w-4 text-gray-500" aria-hidden="true" />
            </summary>
            <div class="mt-3 space-y-2 text-sm">
              <label for="sidebar-brand-search" class="sr-only">Filter merkenlijst</label>
              <input
                id="sidebar-brand-search"
                v-model="brandSearch"
                type="search"
                placeholder="Zoek merk..."
                class="h-8 w-full rounded border border-gray-300 px-2.5 text-xs"
              >
              <div class="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                <label class="flex cursor-pointer items-center gap-2 text-gray-700">
                  <input
                    v-model="selectedBrand"
                    type="radio"
                    name="desktop-brand"
                    value=""
                    class="h-4 w-4"
                    @change="pushQuery(true)"
                  >
                  <span>Alle merken</span>
                </label>
                <label
                  v-for="b in filteredBrandsList"
                  :key="b.slug"
                  class="flex cursor-pointer items-center justify-between gap-2 text-gray-700"
                >
                  <span class="flex items-center gap-2 truncate">
                    <input
                      v-model="selectedBrand"
                      type="radio"
                      name="desktop-brand"
                      :value="b.slug"
                      class="h-4 w-4"
                      @change="pushQuery(true)"
                    >
                    <span class="truncate">{{ b.name }}</span>
                  </span>
                  <span class="text-xs text-gray-400">{{ brandCounts[b.slug] || 0 }}</span>
                </label>
              </div>
            </div>
          </details>

          <!-- Maat -->
          <details class="shop-accordion border-t border-gray-200 pt-4" open>
            <summary class="flex items-center justify-between text-sm font-semibold text-gray-900">
              <span>Maat (EU)</span>
              <ChevronDown class="accordion-chevron h-4 w-4 text-gray-500" aria-hidden="true" />
            </summary>
            <div class="mt-3 flex flex-wrap gap-1.5">
              <button
                v-for="s in sizes"
                :key="s"
                type="button"
                class="rounded border px-2.5 py-1 text-xs font-medium transition-colors"
                :class="
                  selectedSize === s
                    ? 'border-gray-900 bg-gray-900 text-white'
                    : 'border-gray-300 bg-white text-gray-700 hover:border-gray-900'
                "
                @click="
                  selectedSize = selectedSize === s ? null : s;
                  pushQuery(true)
                "
              >
                {{ s }}
              </button>
            </div>
          </details>

          <!-- Prijs -->
          <details class="shop-accordion border-t border-gray-200 pt-4">
            <summary class="flex items-center justify-between text-sm font-semibold text-gray-900">
              <span>Prijs</span>
              <ChevronDown class="accordion-chevron h-4 w-4 text-gray-500" aria-hidden="true" />
            </summary>
            <div class="mt-3 space-y-2 text-sm">
              <label
                v-for="preset in pricePresets"
                :key="String(preset.value)"
                class="flex cursor-pointer items-center gap-2 text-gray-700"
              >
                <input
                  v-model="maxPrice"
                  type="radio"
                  name="desktop-price"
                  :value="preset.value"
                  class="h-4 w-4"
                  @change="pushQuery(true)"
                >
                <span>{{ preset.label }}</span>
              </label>
            </div>
          </details>
        </div>
      </aside>

      <!-- Resultaten kolom -->
      <section ref="resultsSectionRef" class="scroll-mt-28 lg:col-span-9" aria-label="Schoenenoverzicht">
        <!-- Toolbar -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <div class="flex items-center gap-3">
            <button
              type="button"
              class="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 lg:hidden"
              @click="isMobileFilterOpen = true"
            >
              <SlidersHorizontal class="h-4 w-4" aria-hidden="true" />
              <span>Filters</span>
              <span
                v-if="activeFilterChips.length > 0"
                class="rounded-full bg-gray-900 px-1.5 py-0.5 text-xs text-white"
              >
                {{ activeFilterChips.length }}
              </span>
            </button>

            <p class="text-sm text-gray-600">
              <span class="font-semibold text-gray-900">{{ result?.total ?? 0 }}</span>
              {{ (result?.total ?? 0) === 1 ? 'schoen' : 'schoenen' }} gevonden
            </p>
          </div>

          <div class="flex items-center gap-2">
            <label for="archive-sort" class="text-xs font-medium text-gray-600">Sorteren:</label>
            <select
              id="archive-sort"
              v-model="sort"
              class="h-9 rounded-md border border-gray-300 bg-white px-2.5 text-sm text-gray-900"
              @change="pushQuery(false)"
            >
              <option value="newest">Nieuwste eerst</option>
              <option value="price-asc">Prijs: laag naar hoog</option>
              <option value="price-desc">Prijs: hoog naar laag</option>
              <option value="brand-asc">Merk: A–Z</option>
              <option value="name-asc">Modelnaam: A–Z</option>
            </select>
          </div>
        </div>

        <!-- Actieve filter chips -->
        <div v-if="activeFilterChips.length > 0" class="mt-3 flex flex-wrap items-center gap-2">
          <button
            v-for="chip in activeFilterChips"
            :key="chip.key"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-800 hover:bg-gray-100"
            @click="chip.clear()"
          >
            <span>{{ chip.label }}</span>
            <X class="h-3.5 w-3.5 text-gray-500" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="text-xs font-medium text-blue-700 hover:underline"
            @click="resetFilters"
          >
            Wis alle filters
          </button>
        </div>

        <!-- Product grid -->
        <div v-if="pending && !result" class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div v-for="n in 6" :key="n" class="h-72 animate-pulse rounded-lg bg-gray-100" />
        </div>

        <div
          v-else-if="result && result.items.length > 0"
          class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
        >
          <ShoeCard v-for="shoe in result.items" :key="shoe.id" :shoe="shoe" />
        </div>

        <div
          v-else
          class="mt-8 rounded-lg border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center"
        >
          <p class="text-base font-semibold text-gray-900">Geen schoenen gevonden met deze filters</p>
          <p class="mt-1 text-sm text-gray-600">Pas een filter aan of wis je selectie om het volledige aanbod te zien.</p>
          <button
            type="button"
            class="mt-4 inline-flex rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            @click="resetFilters"
          >
            Alle filters wissen
          </button>
        </div>

        <!-- Paginatie -->
        <nav
          v-if="result && result.totalPages > 1"
          aria-label="Paginanavigatie"
          class="mt-10 flex items-center justify-center gap-2"
        >
          <button
            type="button"
            :disabled="page <= 1"
            class="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            @click="goToPage(page - 1)"
          >
            Vorige
          </button>

          <span class="px-3 text-sm text-gray-600">
            Pagina <strong class="text-gray-900">{{ result.page }}</strong> van {{ result.totalPages }}
          </span>

          <button
            type="button"
            :disabled="page >= result.totalPages"
            class="rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            @click="goToPage(page + 1)"
          >
            Volgende
          </button>
        </nav>
      </section>
    </div>

    <!-- Mobiele Filter Drawer (<dialog>) -->
    <dialog
      ref="filterDialogRef"
      class="shop-drawer"
      data-side="left"
      aria-label="Filters"
      @click="onFilterDialogClick"
      @cancel.prevent="isMobileFilterOpen = false"
    >
      <div ref="filterSheetRef" class="shop-drawer-sheet">
        <div class="flex items-center justify-between border-b border-gray-200 px-4 py-3.5">
          <h2 class="text-base font-bold text-gray-900">Filters</h2>
          <button
            type="button"
            autofocus
            class="inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100"
            aria-label="Sluit filters"
            @click="isMobileFilterOpen = false"
          >
            <X class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div class="flex-1 space-y-5 overflow-y-auto p-4 text-sm">
          <!-- Doelgroep -->
          <div>
            <p class="font-semibold text-gray-900">Doelgroep</p>
            <div class="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                class="rounded border px-3 py-1.5 text-left text-xs font-medium"
                :class="!selectedGender ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-300 text-gray-700'"
                @click="
                  selectedGender = '';
                  pushQuery(true)
                "
              >
                Alle
              </button>
              <button
                v-for="(label, key) in GENDER_LABELS"
                :key="key"
                type="button"
                class="rounded border px-3 py-1.5 text-left text-xs font-medium"
                :class="
                  selectedGender === key ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-300 text-gray-700'
                "
                @click="
                  selectedGender = key;
                  pushQuery(true)
                "
              >
                {{ label }}
              </button>
            </div>
          </div>

          <!-- Categorie -->
          <div v-if="!lockedCategory">
            <label for="mobile-cat-select" class="block font-semibold text-gray-900">Categorie</label>
            <select
              id="mobile-cat-select"
              v-model="selectedCategory"
              class="mt-1.5 h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"
              @change="pushQuery(true)"
            >
              <option value="">Alle categorieën</option>
              <option v-for="cat in categories" :key="cat.slug" :value="cat.slug">
                {{ cat.name }}
              </option>
            </select>
          </div>

          <!-- Merk -->
          <div v-if="!lockedBrand">
            <label for="mobile-brand-select" class="block font-semibold text-gray-900">Merk</label>
            <select
              id="mobile-brand-select"
              v-model="selectedBrand"
              class="mt-1.5 h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"
              @change="pushQuery(true)"
            >
              <option value="">Alle merken ({{ brands.length }})</option>
              <option v-for="b in brands" :key="b.slug" :value="b.slug">
                {{ b.name }}
              </option>
            </select>
          </div>

          <!-- Maat -->
          <div>
            <p class="font-semibold text-gray-900">Maat (EU)</p>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <button
                v-for="s in sizes"
                :key="s"
                type="button"
                class="rounded border px-2.5 py-1 text-xs font-medium"
                :class="
                  selectedSize === s ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-300 text-gray-700'
                "
                @click="
                  selectedSize = selectedSize === s ? null : s;
                  pushQuery(true)
                "
              >
                {{ s }}
              </button>
            </div>
          </div>
        </div>

        <div class="flex gap-2 border-t border-gray-200 p-4">
          <button
            type="button"
            class="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700"
            @click="resetFilters"
          >
            Wissen
          </button>
          <button
            type="button"
            class="flex-1 rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white"
            @click="isMobileFilterOpen = false"
          >
            Toon {{ result?.total ?? 0 }} resultaten
          </button>
        </div>
      </div>
    </dialog>
  </div>
</template>
