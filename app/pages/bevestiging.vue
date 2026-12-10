<script setup lang="ts">
import { CheckCircle2 } from 'lucide-vue-next'
import { formatPrice } from '~/composables/useCatalog'

const { lastOrder, hydrateLastOrder } = useLastOrder()

onMounted(() => {
  hydrateLastOrder()
})

useHead({
  title: 'Bestelling ontvangen — SchoenPlein',
})
</script>

<template>
  <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
    <div v-if="!lastOrder" class="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center">
      <h1 class="text-xl font-bold text-gray-900">Geen recente bestelling gevonden</h1>
      <p class="mt-2 text-sm text-gray-600">
        Bekijk ons assortiment om een nieuwe bestelling te plaatsen.
      </p>
      <NuxtLink
        to="/schoenen"
        class="mt-5 inline-flex rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
      >
        Naar alle schoenen
      </NuxtLink>
    </div>

    <div v-else class="rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
      <div class="flex items-start gap-3">
        <CheckCircle2 class="mt-0.5 h-7 w-7 shrink-0 text-emerald-600" aria-hidden="true" />
        <div>
          <p class="text-xs font-semibold tracking-wider text-emerald-700 uppercase">Bevestigd</p>
          <h1 class="mt-1 text-2xl font-bold text-gray-900">Bedankt voor je bestelling!</h1>
          <p class="mt-1.5 text-sm text-gray-600">
            We hebben je aanvraag ontvangen onder ordernummer
            <strong class="font-mono text-gray-900">{{ lastOrder.orderNumber }}</strong>. Er is geen betaling
            uitgevoerd.
          </p>
        </div>
      </div>

      <!-- Gekozen artikelen met uniek ID -->
      <section class="mt-8 border-t border-gray-200 pt-6">
        <h2 class="text-sm font-bold tracking-wider text-gray-500 uppercase">Aangevraagde schoenen</h2>
        <ul class="mt-3 divide-y divide-gray-200">
          <li
            v-for="item in lastOrder.items"
            :key="`${item.sku}-${item.size}`"
            class="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
          >
            <div>
              <p class="font-semibold text-gray-900">{{ item.brand }} — {{ item.name }}</p>
              <p class="text-xs text-gray-600">
                Uniek artikel-ID: <span class="font-mono font-semibold text-gray-900">{{ item.sku }}</span>
                · Maat EU {{ item.size }} · Aantal: {{ item.quantity }}
              </p>
            </div>
            <span class="font-semibold text-gray-900">
              {{ formatPrice(item.unitPrice * item.quantity) }}
            </span>
          </li>
        </ul>

        <div class="mt-3 flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-gray-900">
          <span>Totaalwaarde</span>
          <span>{{ formatPrice(lastOrder.totalAmount) }}</span>
        </div>
      </section>

      <!-- Klantgegevens -->
      <section class="mt-6 grid grid-cols-1 gap-4 rounded-lg bg-gray-50 p-4 text-sm sm:grid-cols-2">
        <div>
          <h3 class="text-xs font-semibold tracking-wider text-gray-500 uppercase">Contact</h3>
          <p class="mt-1 font-medium text-gray-900">{{ lastOrder.customer.fullName }}</p>
          <p class="text-gray-600">{{ lastOrder.customer.email }}</p>
          <p v-if="lastOrder.customer.phone" class="text-gray-600">{{ lastOrder.customer.phone }}</p>
        </div>
        <div>
          <h3 class="text-xs font-semibold tracking-wider text-gray-500 uppercase">Adres</h3>
          <p class="mt-1 text-gray-800">{{ lastOrder.customer.addressLine1 }}</p>
          <p v-if="lastOrder.customer.addressLine2" class="text-gray-800">{{ lastOrder.customer.addressLine2 }}</p>
          <p class="text-gray-800">{{ lastOrder.customer.postalCode }} {{ lastOrder.customer.city }}</p>
          <p class="text-gray-600">{{ lastOrder.customer.country }}</p>
        </div>
      </section>

      <p v-if="lastOrder.source === 'mock'" class="mt-4 text-xs text-gray-500">
        Demo-modus: zodra Strapi gekoppeld is (`NUXT_PUBLIC_USE_MOCK_DATA=false`), wordt elke bestelling automatisch
        opgeslagen via <code>POST /api/orders</code>.
      </p>

      <div class="mt-8 flex flex-wrap gap-3">
        <NuxtLink
          to="/schoenen"
          class="inline-flex rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
        >
          Verder kijken bij schoenen
        </NuxtLink>
        <NuxtLink
          to="/"
          class="inline-flex rounded-md border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Terug naar home
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
