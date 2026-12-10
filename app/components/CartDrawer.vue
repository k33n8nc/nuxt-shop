<script setup lang="ts">
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-vue-next'

const { items, itemCount, subtotal, isDrawerOpen, closeDrawer, updateQuantity, removeItem } = useCart()
const { formatPrice } = useCatalog()

const dialogRef = ref<HTMLDialogElement | null>(null)
const sheetRef = ref<HTMLElement | null>(null)

watch(isDrawerOpen, (open) => {
  const dialog = dialogRef.value
  if (!dialog) return
  if (open && !dialog.open) {
    dialog.showModal()
  } else if (!open && dialog.open) {
    dialog.close()
  }
})

function onDialogClick(event: MouseEvent) {
  if (sheetRef.value && !sheetRef.value.contains(event.target as Node)) {
    closeDrawer()
  }
}

function onCancel(event: Event) {
  event.preventDefault()
  closeDrawer()
}
</script>

<template>
  <dialog
    id="cart-drawer"
    ref="dialogRef"
    class="shop-drawer"
    data-side="right"
    aria-label="Winkelwagen"
    @click="onDialogClick"
    @cancel="onCancel"
  >
    <div ref="sheetRef" class="shop-drawer-sheet">
      <!-- Header -->
      <div class="flex items-center justify-between border-b border-gray-200 px-4 py-4">
        <div class="flex items-center gap-2">
          <ShoppingBag class="h-5 w-5 text-gray-900" aria-hidden="true" />
          <h2 class="text-base font-bold text-gray-900">Winkelwagen ({{ itemCount }})</h2>
        </div>
        <button
          type="button"
          autofocus
          class="inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100"
          aria-label="Sluit winkelwagen"
          @click="closeDrawer"
        >
          <X class="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <!-- Inhoud -->
      <div class="flex-1 overflow-y-auto p-4">
        <div v-if="items.length === 0" class="flex h-full flex-col items-center justify-center text-center">
          <ShoppingBag class="mb-3 h-10 w-10 text-gray-300" aria-hidden="true" />
          <p class="text-sm font-medium text-gray-900">Je winkelwagen is nog leeg</p>
          <p class="mt-1 text-xs text-gray-500">Kies een schoen en selecteer je maat om te beginnen.</p>
          <NuxtLink
            to="/schoenen"
            class="mt-4 inline-flex rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
            @click="closeDrawer"
          >
            Bekijk schoenen
          </NuxtLink>
        </div>

        <ul v-else class="divide-y divide-gray-200">
          <li v-for="entry in items" :key="`${entry.shoe.sku}-${entry.size}`" class="flex gap-3 py-4 first:pt-0">
            <NuxtLink :to="`/schoenen/${entry.shoe.slug}`" class="shrink-0" @click="closeDrawer">
              <img
                :src="entry.shoe.images[0]?.url"
                :alt="entry.shoe.images[0]?.alt"
                class="h-20 w-24 rounded-md border border-gray-200 object-cover"
              >
            </NuxtLink>

            <div class="min-w-0 flex-1">
              <div class="flex items-start justify-between gap-2">
                <div class="min-w-0">
                  <p class="text-xs text-gray-500">{{ entry.shoe.brand.name }}</p>
                  <NuxtLink
                    :to="`/schoenen/${entry.shoe.slug}`"
                    class="block truncate text-sm font-semibold text-gray-900 hover:underline"
                    @click="closeDrawer"
                  >
                    {{ entry.shoe.name }}
                  </NuxtLink>
                </div>
                <button
                  type="button"
                  class="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                  :aria-label="`Verwijder ${entry.shoe.name}`"
                  @click="removeItem(entry.shoe.sku, entry.size)"
                >
                  <Trash2 class="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-600">
                <span class="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[11px] text-gray-700">
                  ID: {{ entry.shoe.sku }}
                </span>
                <span>Maat EU {{ entry.size }}</span>
              </div>

              <div class="mt-3 flex items-center justify-between">
                <div class="inline-flex items-center rounded-md border border-gray-300">
                  <button
                    type="button"
                    class="flex h-7 w-7 items-center justify-center text-gray-600 hover:bg-gray-100"
                    aria-label="Aantal verlagen"
                    @click="updateQuantity(entry.shoe.sku, entry.size, entry.quantity - 1)"
                  >
                    <Minus class="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span class="min-w-7 text-center text-xs font-medium text-gray-900">
                    {{ entry.quantity }}
                  </span>
                  <button
                    type="button"
                    class="flex h-7 w-7 items-center justify-center text-gray-600 hover:bg-gray-100"
                    aria-label="Aantal verhogen"
                    @click="updateQuantity(entry.shoe.sku, entry.size, entry.quantity + 1)"
                  >
                    <Plus class="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <span class="text-sm font-semibold text-gray-900">
                  {{ formatPrice(entry.shoe.price * entry.quantity) }}
                </span>
              </div>
            </div>
          </li>
        </ul>
      </div>

      <!-- Footer -->
      <div v-if="items.length > 0" class="border-t border-gray-200 bg-gray-50 p-4">
        <div class="flex items-center justify-between text-sm">
          <span class="text-gray-600">Totaal (indicatief)</span>
          <span class="text-base font-bold text-gray-900">{{ formatPrice(subtotal) }}</span>
        </div>
        <p class="mt-1 text-xs text-gray-500">
          Geen directe betaling nodig — je vult alleen je e-mail en adres in.
        </p>

        <div class="mt-4 flex flex-col gap-2">
          <NuxtLink
            to="/afrekenen"
            class="flex w-full items-center justify-center rounded-md bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
            @click="closeDrawer"
          >
            Verder naar bestelformulier
          </NuxtLink>
          <NuxtLink
            to="/winkelwagen"
            class="flex w-full items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            @click="closeDrawer"
          >
            Bekijk volledige winkelwagen
          </NuxtLink>
        </div>
      </div>
    </div>
  </dialog>
</template>
