<script setup lang="ts">
import { Check, ChevronDown, Copy, ShoppingBag } from 'lucide-vue-next'
import { GENDER_LABELS, formatPrice } from '~/composables/useCatalog'

const route = useRoute()
const { getShoeBySlug, getRelatedShoes } = useCatalog()
const { addItem, openDrawer } = useCart()

const slug = computed(() => String(route.params.slug || ''))

const { data: productData } = await useAsyncData(
  () => `shoe-detail-${slug.value}`,
  async () => {
    const shoe = await getShoeBySlug(slug.value)
    if (!shoe) return null
    const related = await getRelatedShoes(shoe, 4)
    return { shoe, related }
  },
)

if (!productData.value?.shoe) {
  throw createError({ statusCode: 404, statusMessage: 'Schoen niet gevonden' })
}

const shoe = computed(() => productData.value!.shoe)
const relatedShoes = computed(() => productData.value!.related)

const activeImageIndex = ref(0)
const selectedSize = ref<number | null>(null)
const sizeError = ref(false)
const addedFeedback = ref(false)
const copiedSku = ref(false)

watch(slug, () => {
  activeImageIndex.value = 0
  selectedSize.value = null
  sizeError.value = false
  addedFeedback.value = false
})

function handleAddToCart() {
  if (!selectedSize.value) {
    sizeError.value = true
    return
  }
  sizeError.value = false
  addItem(shoe.value, selectedSize.value, 1)
  addedFeedback.value = true
  openDrawer()
  setTimeout(() => {
    addedFeedback.value = false
  }, 2500)
}

async function copySku() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(shoe.value.sku)
    copiedSku.value = true
    setTimeout(() => {
      copiedSku.value = false
    }, 1800)
  } catch {
    // ignore clipboard restrictions
  }
}

useHead(() => ({
  title: `${shoe.value.brand.name} ${shoe.value.name} (${shoe.value.sku}) — SchoenPlein`,
  meta: [
    {
      name: 'description',
      content: shoe.value.shortDescription,
    },
  ],
}))
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <!-- Breadcrumbs -->
    <nav aria-label="Breadcrumb" class="mb-6 text-xs text-gray-500">
      <ol class="flex flex-wrap items-center gap-1.5">
        <li><NuxtLink to="/" class="hover:text-gray-900">Home</NuxtLink></li>
        <li aria-hidden="true">/</li>
        <li><NuxtLink to="/schoenen" class="hover:text-gray-900">Schoenen</NuxtLink></li>
        <li aria-hidden="true">/</li>
        <li>
          <NuxtLink :to="`/merken/${shoe.brand.slug}`" class="hover:text-gray-900">
            {{ shoe.brand.name }}
          </NuxtLink>
        </li>
        <li aria-hidden="true">/</li>
        <li class="font-medium text-gray-900">{{ shoe.name }}</li>
      </ol>
    </nav>

    <!-- Hoofdsectie: Galerij + Productinfo -->
    <div class="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
      <!-- Links: Afbeeldingen -->
      <div class="lg:col-span-7">
        <div class="overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
          <img
            :src="shoe.images[activeImageIndex]?.url || shoe.images[0]?.url"
            :alt="shoe.images[activeImageIndex]?.alt || shoe.name"
            width="720"
            height="540"
            class="aspect-[4/3] w-full object-cover"
          >
        </div>

        <div v-if="shoe.images.length > 1" class="mt-3 grid grid-cols-3 gap-3">
          <button
            v-for="(img, idx) in shoe.images"
            :key="img.url"
            type="button"
            class="overflow-hidden rounded-lg border bg-gray-100 text-left transition-colors"
            :class="
              activeImageIndex === idx
                ? 'border-gray-900 ring-2 ring-gray-900/15'
                : 'border-gray-200 hover:border-gray-400'
            "
            :aria-label="`Bekijk ${img.label || `afbeelding ${idx + 1}`}`"
            @click="activeImageIndex = idx"
          >
            <img :src="img.url" :alt="img.alt" class="aspect-[4/3] w-full object-cover">
          </button>
        </div>
      </div>

      <!-- Rechts: Details & Bestellen -->
      <div class="lg:col-span-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <NuxtLink
            :to="`/merken/${shoe.brand.slug}`"
            class="text-sm font-semibold text-blue-700 hover:underline"
          >
            {{ shoe.brand.name }}
          </NuxtLink>

          <!-- Unieke ID badge met kopieerknop -->
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 font-mono text-xs font-medium text-gray-800 hover:bg-gray-100"
            title="Kopieer uniek artikel-ID"
            @click="copySku"
          >
            <span>Artikel-ID: {{ shoe.sku }}</span>
            <Check v-if="copiedSku" class="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <Copy v-else class="h-3.5 w-3.5 text-gray-500" aria-hidden="true" />
          </button>
        </div>

        <h1 class="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          {{ shoe.name }}
        </h1>

        <p class="mt-1 text-sm text-gray-600">
          {{ shoe.category.name }} · {{ GENDER_LABELS[shoe.gender] }} · {{ shoe.color }}
        </p>

        <!-- Prijs -->
        <div class="mt-4 flex items-baseline gap-3">
          <span class="text-2xl font-bold text-gray-900">{{ formatPrice(shoe.price) }}</span>
          <span
            v-if="shoe.originalPrice && shoe.originalPrice > shoe.price"
            class="text-base text-gray-400 line-through"
          >
            {{ formatPrice(shoe.originalPrice) }}
          </span>
        </div>

        <p class="mt-4 text-sm leading-relaxed text-gray-700">
          {{ shoe.shortDescription }}
        </p>

        <!-- Maatselectie -->
        <fieldset class="mt-6">
          <div class="flex items-center justify-between">
            <legend class="text-sm font-semibold text-gray-900">Selecteer maat (EU)</legend>
            <span v-if="selectedSize" class="text-xs font-medium text-gray-600">
              Gekozen: EU {{ selectedSize }}
            </span>
          </div>

          <div class="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-5">
            <button
              v-for="size in shoe.sizes"
              :key="size"
              type="button"
              class="h-11 rounded-md border text-sm font-medium transition-colors"
              :class="
                selectedSize === size
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-300 bg-white text-gray-900 hover:border-gray-900'
              "
              :aria-pressed="selectedSize === size"
              @click="
                selectedSize = size;
                sizeError = false
              "
            >
              {{ size }}
            </button>
          </div>

          <p v-if="sizeError" role="alert" class="mt-2 text-xs font-medium text-red-600">
            Kies eerst een schoenmaat voordat je dit artikel toevoegt.
          </p>
        </fieldset>

        <!-- Knoppen -->
        <div class="mt-6 space-y-3">
          <button
            type="button"
            class="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-gray-900 px-6 text-sm font-semibold text-white transition-colors hover:bg-gray-800"
            @click="handleAddToCart"
          >
            <ShoppingBag class="h-4 w-4" aria-hidden="true" />
            <span>{{ addedFeedback ? 'Toegevoegd aan winkelwagen!' : 'Toevoegen aan winkelwagen' }}</span>
          </button>

          <p class="rounded-md bg-gray-50 px-3.5 py-2.5 text-xs text-gray-600 ring-1 ring-gray-200">
            <strong>Bestellen zonder directe betaling:</strong> voeg artikelen toe en rond het bestelformulier af met
            alleen je e-mailadres en bezorgadres.
          </p>
        </div>

        <!-- Accordions voor details -->
        <div class="mt-8 divide-y divide-gray-200 border-y border-gray-200">
          <details class="shop-accordion py-4" open>
            <summary class="flex items-center justify-between text-sm font-semibold text-gray-900">
              <span>Productomschrijving</span>
              <ChevronDown class="accordion-chevron h-4 w-4 text-gray-500" aria-hidden="true" />
            </summary>
            <p class="mt-3 text-sm leading-relaxed text-gray-600">
              {{ shoe.description }}
            </p>
          </details>

          <details class="shop-accordion py-4" open>
            <summary class="flex items-center justify-between text-sm font-semibold text-gray-900">
              <span>Specificaties</span>
              <ChevronDown class="accordion-chevron h-4 w-4 text-gray-500" aria-hidden="true" />
            </summary>
            <dl class="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <dt class="text-gray-500">Uniek artikel-ID</dt>
              <dd class="font-mono font-medium text-gray-900">{{ shoe.sku }}</dd>

              <dt class="text-gray-500">Merk</dt>
              <dd class="text-gray-900">{{ shoe.brand.name }}</dd>

              <dt class="text-gray-500">Categorie</dt>
              <dd class="text-gray-900">{{ shoe.category.name }}</dd>

              <dt class="text-gray-500">Doelgroep</dt>
              <dd class="text-gray-900">{{ GENDER_LABELS[shoe.gender] }}</dd>

              <dt class="text-gray-500">Kleur</dt>
              <dd class="text-gray-900">{{ shoe.color }}</dd>

              <dt class="text-gray-500">Materiaal</dt>
              <dd class="text-gray-900">{{ shoe.material }}</dd>
            </dl>
          </details>

          <details class="shop-accordion py-4">
            <summary class="flex items-center justify-between text-sm font-semibold text-gray-900">
              <span>Hoe werkt het bestelproces?</span>
              <ChevronDown class="accordion-chevron h-4 w-4 text-gray-500" aria-hidden="true" />
            </summary>
            <p class="mt-3 text-sm leading-relaxed text-gray-600">
              Wij verkopen deze schoenen niet via een directe online betaalkoppeling. Wanneer je via de winkelwagen en
              het bestelformulier je aanvraag indient, registreren we het unieke artikel-ID ({{ shoe.sku }}) en de
              gekozen maat op basis van je e-mailadres en bezorgadres.
            </p>
          </details>
        </div>
      </div>
    </div>

    <!-- Gerelateerde schoenen -->
    <section v-if="relatedShoes.length > 0" class="mt-16 border-t border-gray-200 pt-10" aria-labelledby="related-heading">
      <div class="flex items-end justify-between">
        <h2 id="related-heading" class="text-xl font-bold text-gray-900">Vergelijkbare schoenen</h2>
        <NuxtLink :to="`/categorie/${shoe.category.slug}`" class="text-sm font-medium text-blue-700 hover:underline">
          Meer in {{ shoe.category.name }} →
        </NuxtLink>
      </div>

      <div class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <ShoeCard v-for="item in relatedShoes" :key="item.id" :shoe="item" />
      </div>
    </section>
  </div>
</template>
