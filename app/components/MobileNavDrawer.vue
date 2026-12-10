<script setup lang="ts">
import type { Brand, Category } from '#shared/types/shop'
import { ChevronDown, Search, ShoppingBag, X } from 'lucide-vue-next'

const props = defineProps<{
  open: boolean
  brands: Brand[]
  categories: Category[]
}>()

const emit = defineEmits<{
  close: []
}>()

const router = useRouter()
const { itemCount, openDrawer: openCartDrawer } = useCart()

const dialogRef = ref<HTMLDialogElement | null>(null)
const sheetRef = ref<HTMLElement | null>(null)
const brandFilter = ref('')
const searchInput = ref('')

const openSections = reactive({
  doelgroep: true,
  categorieen: false,
  merken: false,
})

const filteredBrands = computed(() => {
  const q = brandFilter.value.trim().toLowerCase()
  if (!q) return props.brands
  return props.brands.filter((b) => b.name.toLowerCase().includes(q))
})

watch(
  () => props.open,
  (isOpen) => {
    const dialog = dialogRef.value
    if (!dialog) return
    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  },
)

function closeDrawer() {
  emit('close')
}

function onDialogClick(event: MouseEvent) {
  if (sheetRef.value && !sheetRef.value.contains(event.target as Node)) {
    closeDrawer()
  }
}

function onCancel(event: Event) {
  event.preventDefault()
  closeDrawer()
}

function handleSearch() {
  const q = searchInput.value.trim()
  closeDrawer()
  router.push({ path: '/schoenen', query: q ? { q } : undefined })
}

function openCartFromMenu() {
  closeDrawer()
  nextTick(() => openCartDrawer())
}
</script>

<template>
  <dialog
    id="mobile-nav-drawer"
    ref="dialogRef"
    class="shop-drawer"
    data-side="left"
    aria-label="Mobiele navigatie"
    @click="onDialogClick"
    @cancel="onCancel"
  >
    <div ref="sheetRef" class="shop-drawer-sheet">
      <!-- Header -->
      <div class="flex items-center justify-between border-b border-gray-200 px-4 py-3.5">
        <span class="text-base font-bold text-gray-900">Menu</span>
        <button
          type="button"
          autofocus
          class="inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100"
          aria-label="Sluit menu"
          @click="closeDrawer"
        >
          <X class="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <!-- Zoekbalk in drawer -->
      <form role="search" class="border-b border-gray-100 p-4" @submit.prevent="handleSearch">
        <label for="drawer-search" class="sr-only">Zoek schoenen</label>
        <div class="relative">
          <Search
            class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            id="drawer-search"
            v-model="searchInput"
            type="search"
            placeholder="Zoek merk, model of artikel-ID..."
            class="h-10 w-full rounded-md border border-gray-300 bg-gray-50 pl-9 pr-3 text-sm text-gray-900"
          >
        </div>
      </form>

      <!-- Navigatieboom -->
      <nav aria-label="Mobiele categorieën" class="flex-1 overflow-y-auto px-4 py-3">
        <ul class="divide-y divide-gray-100 text-sm">
          <li class="py-2">
            <NuxtLink
              to="/schoenen"
              class="block py-1.5 font-semibold text-gray-900 hover:text-blue-700"
              @click="closeDrawer"
            >
              Alle schoenen bekijken
            </NuxtLink>
          </li>

          <!-- Doelgroep -->
          <li class="py-2">
            <button
              type="button"
              class="flex w-full items-center justify-between py-1.5 font-semibold text-gray-900"
              :aria-expanded="openSections.doelgroep"
              aria-controls="mobile-sec-doelgroep"
              @click="openSections.doelgroep = !openSections.doelgroep"
            >
              <span>Doelgroep</span>
              <ChevronDown
                class="h-4 w-4 text-gray-500 transition-transform"
                :class="{ 'rotate-180': openSections.doelgroep }"
                aria-hidden="true"
              />
            </button>
            <ul v-show="openSections.doelgroep" id="mobile-sec-doelgroep" class="mt-1 space-y-1 pl-3">
              <li>
                <NuxtLink to="/schoenen?gender=heren" class="block py-1.5 text-gray-700" @click="closeDrawer">
                  Heren
                </NuxtLink>
              </li>
              <li>
                <NuxtLink to="/schoenen?gender=dames" class="block py-1.5 text-gray-700" @click="closeDrawer">
                  Dames
                </NuxtLink>
              </li>
              <li>
                <NuxtLink to="/schoenen?gender=unisex" class="block py-1.5 text-gray-700" @click="closeDrawer">
                  Unisex
                </NuxtLink>
              </li>
              <li>
                <NuxtLink to="/schoenen?gender=kinderen" class="block py-1.5 text-gray-700" @click="closeDrawer">
                  Kinderen
                </NuxtLink>
              </li>
            </ul>
          </li>

          <!-- Categorieën -->
          <li class="py-2">
            <button
              type="button"
              class="flex w-full items-center justify-between py-1.5 font-semibold text-gray-900"
              :aria-expanded="openSections.categorieen"
              aria-controls="mobile-sec-categorieen"
              @click="openSections.categorieen = !openSections.categorieen"
            >
              <span>Categorieën</span>
              <ChevronDown
                class="h-4 w-4 text-gray-500 transition-transform"
                :class="{ 'rotate-180': openSections.categorieen }"
                aria-hidden="true"
              />
            </button>
            <ul v-show="openSections.categorieen" id="mobile-sec-categorieen" class="mt-1 space-y-1 pl-3">
              <li v-for="cat in categories" :key="cat.slug">
                <NuxtLink
                  :to="`/categorie/${cat.slug}`"
                  class="block py-1.5 text-gray-700"
                  @click="closeDrawer"
                >
                  {{ cat.name }}
                </NuxtLink>
              </li>
            </ul>
          </li>

          <!-- Merken met snelzoekveld -->
          <li class="py-2">
            <button
              type="button"
              class="flex w-full items-center justify-between py-1.5 font-semibold text-gray-900"
              :aria-expanded="openSections.merken"
              aria-controls="mobile-sec-merken"
              @click="openSections.merken = !openSections.merken"
            >
              <span>Merken ({{ brands.length }})</span>
              <ChevronDown
                class="h-4 w-4 text-gray-500 transition-transform"
                :class="{ 'rotate-180': openSections.merken }"
                aria-hidden="true"
              />
            </button>
            <div v-show="openSections.merken" id="mobile-sec-merken" class="mt-2 space-y-2 pl-2">
              <label for="mobile-brand-filter" class="sr-only">Filter merken</label>
              <input
                id="mobile-brand-filter"
                v-model="brandFilter"
                type="search"
                placeholder="Filter merknaam..."
                class="h-9 w-full rounded border border-gray-300 px-2.5 text-sm"
              >
              <ul class="max-h-56 space-y-1 overflow-y-auto pl-1">
                <li v-for="brand in filteredBrands" :key="brand.slug">
                  <NuxtLink
                    :to="`/merken/${brand.slug}`"
                    class="block py-1 text-gray-700"
                    @click="closeDrawer"
                  >
                    {{ brand.name }}
                  </NuxtLink>
                </li>
              </ul>
              <NuxtLink
                to="/merken"
                class="inline-block pt-1 text-xs font-semibold text-blue-700"
                @click="closeDrawer"
              >
                Alle merken A–Z bekijken →
              </NuxtLink>
            </div>
          </li>
        </ul>
      </nav>

      <!-- Footer CTA -->
      <div class="border-t border-gray-200 p-4">
        <button
          type="button"
          class="flex w-full items-center justify-center gap-2 rounded-md bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
          @click="openCartFromMenu"
        >
          <ShoppingBag class="h-4 w-4" aria-hidden="true" />
          <span>Winkelwagen ({{ itemCount }})</span>
        </button>
      </div>
    </div>
  </dialog>
</template>
