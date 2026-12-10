<script setup lang="ts">
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-vue-next'
import { formatPrice } from '~/composables/useCatalog'

const { items, itemCount, subtotal, hydrate, updateQuantity, removeItem, clearCart } = useCart()

onMounted(() => {
  hydrate()
})

useHead({
  title: 'Winkelwagen — SchoenPlein',
})
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" class="text-xs text-gray-500">
      <ol class="flex items-center gap-1.5">
        <li><NuxtLink to="/" class="hover:text-gray-900">Home</NuxtLink></li>
        <li aria-hidden="true">/</li>
        <li class="font-medium text-gray-900">Winkelwagen</li>
      </ol>
    </nav>

    <div class="mt-2 flex items-end justify-between border-b border-gray-200 pb-5">
      <h1 class="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
        Winkelwagen ({{ itemCount }})
      </h1>
      <button
        v-if="items.length > 0"
        type="button"
        class="text-xs font-medium text-gray-500 hover:text-red-600 hover:underline"
        @click="clearCart"
      >
        Winkelwagen legen
      </button>
    </div>

    <div v-if="items.length === 0" class="mt-10 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
      <ShoppingBag class="mx-auto h-10 w-10 text-gray-300" aria-hidden="true" />
      <h2 class="mt-3 text-base font-semibold text-gray-900">Je winkelwagen is leeg</h2>
      <p class="mt-1 text-sm text-gray-600">Zoek een schoen, kies je maat en voeg deze toe aan je overzicht.</p>
      <NuxtLink
        to="/schoenen"
        class="mt-5 inline-flex items-center gap-2 rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
      >
        <span>Naar alle schoenen</span>
        <ArrowRight class="h-4 w-4" aria-hidden="true" />
      </NuxtLink>
    </div>

    <div v-else class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
      <!-- Items lijst -->
      <div class="lg:col-span-8">
        <ul class="divide-y divide-gray-200 border-y border-gray-200">
          <li
            v-for="entry in items"
            :key="`${entry.shoe.sku}-${entry.size}`"
            class="flex flex-col gap-4 py-5 sm:flex-row sm:items-center"
          >
            <NuxtLink :to="`/schoenen/${entry.shoe.slug}`" class="shrink-0">
              <img
                :src="entry.shoe.images[0]?.url"
                :alt="entry.shoe.images[0]?.alt"
                class="h-24 w-32 rounded-lg border border-gray-200 object-cover"
              >
            </NuxtLink>

            <div class="min-w-0 flex-1">
              <p class="text-xs font-medium text-gray-500">{{ entry.shoe.brand.name }}</p>
              <NuxtLink
                :to="`/schoenen/${entry.shoe.slug}`"
                class="text-base font-semibold text-gray-900 hover:text-blue-700"
              >
                {{ entry.shoe.name }}
              </NuxtLink>
              <div class="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-gray-600">
                <span class="rounded bg-gray-100 px-2 py-0.5 font-mono font-medium text-gray-800">
                  ID: {{ entry.shoe.sku }}
                </span>
                <span>Maat: EU {{ entry.size }}</span>
                <span>· {{ entry.shoe.color }}</span>
              </div>
            </div>

            <div class="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
              <p class="text-base font-bold text-gray-900">
                {{ formatPrice(entry.shoe.price * entry.quantity) }}
              </p>

              <div class="flex items-center gap-3">
                <div class="inline-flex items-center rounded-md border border-gray-300">
                  <button
                    type="button"
                    class="flex h-8 w-8 items-center justify-center text-gray-600 hover:bg-gray-100"
                    aria-label="Aantal verlagen"
                    @click="updateQuantity(entry.shoe.sku, entry.size, entry.quantity - 1)"
                  >
                    <Minus class="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span class="min-w-8 text-center text-sm font-medium">{{ entry.quantity }}</span>
                  <button
                    type="button"
                    class="flex h-8 w-8 items-center justify-center text-gray-600 hover:bg-gray-100"
                    aria-label="Aantal verhogen"
                    @click="updateQuantity(entry.shoe.sku, entry.size, entry.quantity + 1)"
                  >
                    <Plus class="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  class="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                  :aria-label="`Verwijder ${entry.shoe.name}`"
                  @click="removeItem(entry.shoe.sku, entry.size)"
                >
                  <Trash2 class="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </li>
        </ul>
      </div>

      <!-- Overzicht -->
      <aside class="lg:col-span-4">
        <div class="rounded-xl border border-gray-200 bg-gray-50 p-6">
          <h2 class="text-base font-bold text-gray-900">Overzicht</h2>

          <dl class="mt-4 space-y-2.5 text-sm">
            <div class="flex justify-between">
              <dt class="text-gray-600">Artikelen ({{ itemCount }})</dt>
              <dd class="font-medium text-gray-900">{{ formatPrice(subtotal) }}</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-600">Online betaling</dt>
              <dd class="font-medium text-emerald-700">Niet vereist</dd>
            </div>
            <div class="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-gray-900">
              <dt>Totaal (indicatief)</dt>
              <dd>{{ formatPrice(subtotal) }}</dd>
            </div>
          </dl>

          <p class="mt-3 text-xs leading-relaxed text-gray-600">
            In de volgende stap vul je alleen je e-mailadres en adresgegevens in. Je hoeft niets te betalen.
          </p>

          <NuxtLink
            to="/afrekenen"
            class="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-gray-900 px-4 text-sm font-semibold text-white hover:bg-gray-800"
          >
            <span>Naar bestelformulier</span>
            <ArrowRight class="h-4 w-4" aria-hidden="true" />
          </NuxtLink>

          <NuxtLink
            to="/schoenen"
            class="mt-2.5 block text-center text-xs font-medium text-gray-600 hover:text-gray-900 hover:underline"
          >
            Verder winkelen
          </NuxtLink>
        </div>
      </aside>
    </div>
  </div>
</template>
