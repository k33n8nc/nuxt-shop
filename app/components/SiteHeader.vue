<script setup lang="ts">
import { ChevronDown, Menu, Search, ShoppingBag, X } from 'lucide-vue-next'

type MegaMenuKey = 'schoenen' | 'merken' | 'heren' | 'dames' | null

const config = useRuntimeConfig()
const route = useRoute()
const router = useRouter()
const { loadAllBrands, loadAllCategories, getBrandCounts, getCategoryCounts, formatPrice, loadAllShoes } = useCatalog()
const { itemCount, openDrawer: openCartDrawer, hydrate: hydrateCart } = useCart()

const { data: navData } = await useAsyncData('site-nav-data', async () => {
  const [brands, categories, brandCounts, categoryCounts, shoes] = await Promise.all([
    loadAllBrands(),
    loadAllCategories(),
    getBrandCounts(),
    getCategoryCounts(),
    loadAllShoes(),
  ])
  return {
    brands,
    categories,
    brandCounts,
    categoryCounts,
    newestShoes: shoes.slice(0, 2),
  }
})

const brands = computed(() => navData.value?.brands ?? [])
const featuredBrands = computed(() => brands.value.filter((b) => b.featured))
const categories = computed(() => navData.value?.categories ?? [])
const brandCounts = computed(() => navData.value?.brandCounts ?? {})
const categoryCounts = computed(() => navData.value?.categoryCounts ?? {})
const newestShoes = computed(() => navData.value?.newestShoes ?? [])

const activeMenu = ref<MegaMenuKey>(null)
const isPinned = ref(false)
const isMobileMenuOpen = ref(false)
const isMobileSearchOpen = ref(false)
const searchQuery = ref('')
const headerRef = ref<HTMLElement | null>(null)

let hoverCloseTimer: ReturnType<typeof setTimeout> | null = null

function clearHoverTimer() {
  if (hoverCloseTimer) {
    clearTimeout(hoverCloseTimer)
    hoverCloseTimer = null
  }
}

function canHoverPointer(event: PointerEvent): boolean {
  if (!import.meta.client) return false
  return event.pointerType !== 'touch' && window.matchMedia('(hover: hover)').matches
}

function handleTriggerEnter(key: Exclude<MegaMenuKey, null>, event: PointerEvent) {
  if (!canHoverPointer(event)) return
  clearHoverTimer()
  if (!isPinned.value || activeMenu.value !== key) {
    activeMenu.value = key
  }
}

function handleNavLeave(event: PointerEvent) {
  if (!canHoverPointer(event) || isPinned.value) return
  clearHoverTimer()
  hoverCloseTimer = setTimeout(() => {
    activeMenu.value = null
  }, 140)
}

function handlePanelEnter() {
  clearHoverTimer()
}

function toggleMenu(key: Exclude<MegaMenuKey, null>) {
  clearHoverTimer()
  if (activeMenu.value === key && isPinned.value) {
    activeMenu.value = null
    isPinned.value = false
  } else {
    activeMenu.value = key
    isPinned.value = true
  }
}

function closeMegaMenu() {
  clearHoverTimer()
  activeMenu.value = null
  isPinned.value = false
}

function handleFocusOut(event: FocusEvent) {
  const nextTarget = event.relatedTarget as Node | null
  if (nextTarget && headerRef.value && !headerRef.value.contains(nextTarget)) {
    closeMegaMenu()
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && activeMenu.value) {
    closeMegaMenu()
  }
}

function handleClickOutside(event: MouseEvent) {
  if (activeMenu.value && headerRef.value && !headerRef.value.contains(event.target as Node)) {
    closeMegaMenu()
  }
}

function submitSearch() {
  const q = searchQuery.value.trim()
  isMobileSearchOpen.value = false
  closeMegaMenu()
  router.push({
    path: '/schoenen',
    query: q ? { q } : undefined,
  })
}

watch(
  () => route.fullPath,
  () => {
    closeMegaMenu()
    isMobileMenuOpen.value = false
    if (typeof route.query.q === 'string') {
      searchQuery.value = route.query.q
    }
  },
)

onMounted(() => {
  hydrateCart()
  if (typeof route.query.q === 'string') {
    searchQuery.value = route.query.q
  }
  document.addEventListener('keydown', handleKeydown)
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  clearHoverTimer()
  document.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <header
    ref="headerRef"
    class="sticky top-0 z-40 border-b border-gray-200 bg-white"
    @pointerleave="handleNavLeave"
    @focusout="handleFocusOut"
  >
    <!-- Bovenste infobalk -->
    <div class="border-b border-gray-100 bg-gray-900 text-xs text-gray-200">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
        <p class="truncate">
          Alle bekende schoenenmerken · Uniek artikelnummer per item · Bestellen zonder directe betaling
        </p>
        <NuxtLink
          to="/merken"
          class="hidden shrink-0 font-medium text-white underline-offset-4 hover:underline sm:inline"
        >
          {{ brands.length }} merken op voorraad
        </NuxtLink>
      </div>
    </div>

    <!-- Hoofdbalk -->
    <div class="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
      <!-- Links: Mobiel menu + Logo -->
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="inline-flex h-10 w-10 items-center justify-center rounded-md border border-gray-200 text-gray-700 hover:bg-gray-50 lg:hidden"
          aria-label="Open menu"
          :aria-expanded="isMobileMenuOpen"
          aria-controls="mobile-nav-drawer"
          @click="isMobileMenuOpen = true"
        >
          <Menu class="h-5 w-5" aria-hidden="true" />
        </button>

        <NuxtLink
          to="/"
          class="flex items-center gap-2 text-lg font-bold tracking-tight text-gray-900"
        >
          <span
            class="inline-flex h-8 w-8 items-center justify-center rounded-md bg-gray-900 text-sm font-bold text-white"
            aria-hidden="true"
          >
            SP
          </span>
          <span>{{ config.public.siteName }}</span>
        </NuxtLink>
      </div>

      <!-- Midden: Desktop hoofdnavigatie met Mega Menu triggers -->
      <nav aria-label="Hoofdnavigatie" class="hidden lg:flex lg:items-center lg:gap-1">
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
          :class="{ 'bg-gray-100 text-gray-900': activeMenu === 'schoenen' }"
          :aria-expanded="activeMenu === 'schoenen'"
          aria-controls="mega-menu-schoenen"
          @pointerenter="handleTriggerEnter('schoenen', $event)"
          @click="toggleMenu('schoenen')"
        >
          <span>Schoenen</span>
          <ChevronDown
            class="h-4 w-4 transition-transform"
            :class="{ 'rotate-180': activeMenu === 'schoenen' }"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
          :class="{ 'bg-gray-100 text-gray-900': activeMenu === 'merken' }"
          :aria-expanded="activeMenu === 'merken'"
          aria-controls="mega-menu-merken"
          @pointerenter="handleTriggerEnter('merken', $event)"
          @click="toggleMenu('merken')"
        >
          <span>Merken</span>
          <ChevronDown
            class="h-4 w-4 transition-transform"
            :class="{ 'rotate-180': activeMenu === 'merken' }"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
          :class="{ 'bg-gray-100 text-gray-900': activeMenu === 'heren' }"
          :aria-expanded="activeMenu === 'heren'"
          aria-controls="mega-menu-heren"
          @pointerenter="handleTriggerEnter('heren', $event)"
          @click="toggleMenu('heren')"
        >
          <span>Heren</span>
          <ChevronDown
            class="h-4 w-4 transition-transform"
            :class="{ 'rotate-180': activeMenu === 'heren' }"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          class="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
          :class="{ 'bg-gray-100 text-gray-900': activeMenu === 'dames' }"
          :aria-expanded="activeMenu === 'dames'"
          aria-controls="mega-menu-dames"
          @pointerenter="handleTriggerEnter('dames', $event)"
          @click="toggleMenu('dames')"
        >
          <span>Dames</span>
          <ChevronDown
            class="h-4 w-4 transition-transform"
            :class="{ 'rotate-180': activeMenu === 'dames' }"
            aria-hidden="true"
          />
        </button>

        <NuxtLink
          to="/schoenen"
          class="rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
          :aria-current="route.path === '/schoenen' && !route.query.gender ? 'page' : undefined"
          @pointerenter="closeMegaMenu"
        >
          Alle schoenen
        </NuxtLink>
      </nav>

      <!-- Rechts: Zoeken + Winkelwagen -->
      <div class="flex items-center gap-2">
        <form
          role="search"
          class="hidden items-center md:flex"
          @submit.prevent="submitSearch"
        >
          <label for="header-search" class="sr-only">Zoek op merk, model of artikel-ID</label>
          <div class="relative">
            <Search
              class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              id="header-search"
              v-model="searchQuery"
              type="search"
              placeholder="Zoek merk, model of ID..."
              class="h-10 w-52 rounded-md border border-gray-300 bg-gray-50 pl-9 pr-3 text-sm text-gray-900 placeholder:text-gray-500 focus:border-blue-600 focus:bg-white lg:w-64"
            >
          </div>
        </form>

        <button
          type="button"
          class="inline-flex h-10 w-10 items-center justify-center rounded-md border border-gray-200 text-gray-700 hover:bg-gray-50 md:hidden"
          aria-label="Zoeken openen"
          :aria-expanded="isMobileSearchOpen"
          @click="isMobileSearchOpen = !isMobileSearchOpen"
        >
          <Search v-if="!isMobileSearchOpen" class="h-5 w-5" aria-hidden="true" />
          <X v-else class="h-5 w-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          class="relative inline-flex h-10 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-medium text-gray-900 hover:bg-gray-50"
          aria-label="Open winkelwagen"
          @click="openCartDrawer"
        >
          <ShoppingBag class="h-5 w-5 text-gray-700" aria-hidden="true" />
          <span class="hidden sm:inline">Winkelwagen</span>
          <span
            class="inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold"
            :class="itemCount > 0 ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700'"
          >
            {{ itemCount }}
          </span>
        </button>
      </div>
    </div>

    <!-- Mobiele zoekbalk -->
    <div v-if="isMobileSearchOpen" class="border-t border-gray-200 bg-gray-50 px-4 py-3 md:hidden">
      <form role="search" class="flex gap-2" @submit.prevent="submitSearch">
        <label for="mobile-header-search" class="sr-only">Zoek op merk, model of artikel-ID</label>
        <input
          id="mobile-header-search"
          v-model="searchQuery"
          type="search"
          placeholder="Zoek merk, model of artikel-ID (bijv. SP-NKE-001)"
          class="h-10 flex-1 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900"
        >
        <button
          type="submit"
          class="h-10 rounded-md bg-gray-900 px-4 text-sm font-medium text-white hover:bg-gray-800"
        >
          Zoek
        </button>
      </form>
    </div>

    <!-- DESKTOP MEGA MENU PANEL -->
    <div
      v-if="activeMenu"
      :id="`mega-menu-${activeMenu}`"
      class="absolute inset-x-0 top-full z-50 hidden border-b border-gray-200 bg-white shadow-xl lg:block"
      @pointerenter="handlePanelEnter"
    >
      <div class="mx-auto max-w-7xl px-6 py-7 lg:px-8">
        <!-- MEGA MENU: SCHOENEN -->
        <div v-if="activeMenu === 'schoenen'" class="grid grid-cols-12 gap-8">
          <div class="col-span-3">
            <p class="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase">Doelgroep</p>
            <ul class="space-y-2 text-sm">
              <li>
                <NuxtLink to="/schoenen?gender=heren" class="block rounded py-1 text-gray-800 hover:text-blue-700">
                  Herenschoenen
                </NuxtLink>
              </li>
              <li>
                <NuxtLink to="/schoenen?gender=dames" class="block rounded py-1 text-gray-800 hover:text-blue-700">
                  Damesschoenen
                </NuxtLink>
              </li>
              <li>
                <NuxtLink to="/schoenen?gender=unisex" class="block rounded py-1 text-gray-800 hover:text-blue-700">
                  Unisex modellen
                </NuxtLink>
              </li>
              <li>
                <NuxtLink to="/schoenen?gender=kinderen" class="block rounded py-1 text-gray-800 hover:text-blue-700">
                  Kinderschoenen
                </NuxtLink>
              </li>
            </ul>
            <div class="mt-5 border-t border-gray-100 pt-4">
              <NuxtLink to="/schoenen" class="text-sm font-semibold text-blue-700 hover:underline">
                Bekijk alle schoenen →
              </NuxtLink>
            </div>
          </div>

          <div class="col-span-3">
            <p class="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase">Categorieën</p>
            <ul class="space-y-2 text-sm">
              <li v-for="cat in categories" :key="cat.slug">
                <NuxtLink
                  :to="`/categorie/${cat.slug}`"
                  class="flex items-center justify-between rounded py-1 text-gray-800 hover:text-blue-700"
                >
                  <span>{{ cat.name }}</span>
                  <span class="text-xs text-gray-400">{{ categoryCounts[cat.slug] || 0 }}</span>
                </NuxtLink>
              </li>
            </ul>
          </div>

          <div class="col-span-3">
            <p class="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase">Populaire merken</p>
            <ul class="grid grid-cols-1 gap-1.5 text-sm">
              <li v-for="brand in featuredBrands.slice(0, 8)" :key="brand.slug">
                <NuxtLink
                  :to="`/merken/${brand.slug}`"
                  class="flex items-center justify-between rounded py-1 text-gray-800 hover:text-blue-700"
                >
                  <span>{{ brand.name }}</span>
                  <span class="text-xs text-gray-400">{{ brandCounts[brand.slug] || 0 }}</span>
                </NuxtLink>
              </li>
            </ul>
            <div class="mt-4">
              <NuxtLink to="/merken" class="text-sm font-semibold text-blue-700 hover:underline">
                Alle {{ brands.length }} merken →
              </NuxtLink>
            </div>
          </div>

          <div class="col-span-3">
            <p class="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase">Nieuw binnen</p>
            <div class="space-y-3">
              <NuxtLink
                v-for="shoe in newestShoes"
                :key="shoe.id"
                :to="`/schoenen/${shoe.slug}`"
                class="flex items-center gap-3 rounded-lg border border-gray-200 p-2.5 transition-colors hover:border-gray-400"
              >
                <img
                  :src="shoe.images[0]?.url"
                  :alt="shoe.images[0]?.alt"
                  class="h-14 w-16 rounded object-cover"
                >
                <div class="min-w-0">
                  <p class="truncate text-xs text-gray-500">{{ shoe.brand.name }}</p>
                  <p class="truncate text-sm font-medium text-gray-900">{{ shoe.name }}</p>
                  <p class="text-xs font-semibold text-gray-900">{{ formatPrice(shoe.price) }}</p>
                </div>
              </NuxtLink>
            </div>
          </div>
        </div>

        <!-- MEGA MENU: MERKEN (gebouwd voor veel merken) -->
        <div v-else-if="activeMenu === 'merken'" class="grid grid-cols-12 gap-8">
          <div class="col-span-4 border-r border-gray-100 pr-6">
            <p class="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase">Uitgelichte merken</p>
            <div class="grid grid-cols-2 gap-2">
              <NuxtLink
                v-for="brand in featuredBrands"
                :key="brand.slug"
                :to="`/merken/${brand.slug}`"
                class="rounded-md border border-gray-200 px-3 py-2 text-sm font-medium text-gray-800 transition-colors hover:border-gray-900 hover:bg-gray-50"
              >
                {{ brand.name }}
              </NuxtLink>
            </div>
          </div>

          <div class="col-span-8">
            <div class="mb-3 flex items-center justify-between">
              <p class="text-xs font-semibold tracking-wider text-gray-500 uppercase">
                Alle merken A–Z ({{ brands.length }})
              </p>
              <NuxtLink to="/merken" class="text-sm font-semibold text-blue-700 hover:underline">
                Volledig merkenoverzicht →
              </NuxtLink>
            </div>
            <ul class="grid grid-cols-3 gap-x-6 gap-y-2 text-sm xl:grid-cols-4">
              <li v-for="brand in brands" :key="brand.slug">
                <NuxtLink
                  :to="`/merken/${brand.slug}`"
                  class="flex items-center justify-between rounded py-1 text-gray-700 hover:text-blue-700"
                >
                  <span class="truncate">{{ brand.name }}</span>
                  <span class="ml-2 text-xs text-gray-400">({{ brandCounts[brand.slug] || 0 }})</span>
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>

        <!-- MEGA MENU: HEREN / DAMES -->
        <div v-else-if="activeMenu === 'heren' || activeMenu === 'dames'" class="grid grid-cols-12 gap-8">
          <div class="col-span-4">
            <p class="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase">
              {{ activeMenu === 'heren' ? 'Herenschoenen' : 'Damesschoenen' }} per categorie
            </p>
            <ul class="space-y-2 text-sm">
              <li v-for="cat in categories" :key="cat.slug">
                <NuxtLink
                  :to="{ path: '/schoenen', query: { gender: activeMenu, category: cat.slug } }"
                  class="block rounded py-1 text-gray-800 hover:text-blue-700"
                >
                  {{ cat.name }} voor {{ activeMenu }}
                </NuxtLink>
              </li>
            </ul>
          </div>

          <div class="col-span-4">
            <p class="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase">
              Populaire merken ({{ activeMenu }})
            </p>
            <ul class="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <li v-for="brand in brands.slice(0, 12)" :key="brand.slug">
                <NuxtLink
                  :to="{ path: '/schoenen', query: { gender: activeMenu, brand: brand.slug } }"
                  class="block rounded py-1 text-gray-800 hover:text-blue-700"
                >
                  {{ brand.name }}
                </NuxtLink>
              </li>
            </ul>
          </div>

          <div class="col-span-4 flex flex-col justify-between rounded-lg bg-gray-50 p-5">
            <div>
              <p class="text-xs font-semibold tracking-wider text-gray-500 uppercase">Collectie</p>
              <h3 class="mt-1 text-lg font-semibold text-gray-900">
                Alle {{ activeMenu === 'heren' ? 'herenschoenen' : 'damesschoenen' }}
              </h3>
              <p class="mt-1 text-sm text-gray-600">
                Filter eenvoudig op maat, merk en categorie. Elk model heeft een uniek artikelnummer.
              </p>
            </div>
            <div class="mt-4">
              <NuxtLink
                :to="{ path: '/schoenen', query: { gender: activeMenu } }"
                class="inline-flex items-center rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
              >
                Bekijk {{ activeMenu }}collectie
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobiele navigatie drawer -->
    <MobileNavDrawer
      :open="isMobileMenuOpen"
      :brands="brands"
      :categories="categories"
      @close="isMobileMenuOpen = false"
    />
  </header>
</template>
