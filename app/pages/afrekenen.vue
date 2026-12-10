<script setup lang="ts">
import type { CheckoutCustomer } from '#shared/types/shop'
import { Info, ShoppingBag } from 'lucide-vue-next'
import { formatPrice } from '~/composables/useCatalog'

const router = useRouter()
const { items, itemCount, subtotal, hydrate, clearCart } = useCart()
const { submitOrder } = useStrapi()
const { setLastOrder } = useLastOrder()

const form = reactive<CheckoutCustomer>({
  fullName: '',
  email: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  postalCode: '',
  city: '',
  country: 'Nederland',
  notes: '',
})

const isSubmitting = ref(false)
const submitError = ref('')

onMounted(() => {
  hydrate()
})

async function handleSubmit() {
  if (items.value.length === 0) return
  submitError.value = ''
  isSubmitting.value = true

  try {
    const confirmation = await submitOrder({
      customer: {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone?.trim() || undefined,
        addressLine1: form.addressLine1.trim(),
        addressLine2: form.addressLine2?.trim() || undefined,
        postalCode: form.postalCode.trim(),
        city: form.city.trim(),
        country: form.country.trim() || 'Nederland',
        notes: form.notes?.trim() || undefined,
      },
      items: items.value.map((entry) => ({
        sku: entry.shoe.sku,
        shoeId: entry.shoe.id,
        name: entry.shoe.name,
        brand: entry.shoe.brand.name,
        size: entry.size,
        quantity: entry.quantity,
        unitPrice: entry.shoe.price,
      })),
      totalAmount: subtotal.value,
    })

    setLastOrder(confirmation)
    clearCart()
    await router.push('/bevestiging')
  } catch (err) {
    console.error('[SchoenPlein] Fout bij versturen bestelling:', err)
    submitError.value =
      'Er ging iets mis bij het versturen van je bestelling. Controleer je gegevens en probeer het opnieuw.'
  } finally {
    isSubmitting.value = false
  }
}

useHead({
  title: 'Bestelformulier — SchoenPlein',
})
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" class="text-xs text-gray-500">
      <ol class="flex items-center gap-1.5">
        <li><NuxtLink to="/" class="hover:text-gray-900">Home</NuxtLink></li>
        <li aria-hidden="true">/</li>
        <li><NuxtLink to="/winkelwagen" class="hover:text-gray-900">Winkelwagen</NuxtLink></li>
        <li aria-hidden="true">/</li>
        <li class="font-medium text-gray-900">Bestelformulier</li>
      </ol>
    </nav>

    <div class="mt-2 border-b border-gray-200 pb-5">
      <h1 class="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Bestelling afronden</h1>
      <p class="mt-1.5 text-sm text-gray-600">
        Vul je e-mailadres en adres in om je gekozen schoenen aan te vragen. Er vindt geen betaling plaats.
      </p>
    </div>

    <!-- Lege winkelwagen melding -->
    <div v-if="items.length === 0" class="mt-10 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
      <ShoppingBag class="mx-auto h-10 w-10 text-gray-300" aria-hidden="true" />
      <h2 class="mt-3 text-base font-semibold text-gray-900">Geen artikelen om af te rekenen</h2>
      <p class="mt-1 text-sm text-gray-600">Voeg eerst één of meerdere schoenen toe aan je winkelwagen.</p>
      <NuxtLink
        to="/schoenen"
        class="mt-5 inline-flex rounded-md bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
      >
        Bekijk schoenen
      </NuxtLink>
    </div>

    <!-- Checkout layout -->
    <div v-else class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
      <!-- Formulier -->
      <div class="lg:col-span-7">
        <div class="mb-6 flex gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          <Info class="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
          <div>
            <p class="font-semibold">Geen betaalkoppeling vereist</p>
            <p class="mt-0.5 text-xs leading-relaxed text-blue-800">
              Je bestelt rechtstreeks via dit formulier zonder te betalen. We koppelen je gegevens aan de unieke
              artikelnummers van de gekozen schoenen.
            </p>
          </div>
        </div>

        <form class="space-y-6" @submit.prevent="handleSubmit">
          <!-- Contactgegevens -->
          <section class="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
            <h2 class="text-base font-bold text-gray-900">1. Contactgegevens</h2>

            <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label for="full-name" class="block text-sm font-medium text-gray-800">
                  Volledige naam <span class="text-red-600">*</span>
                </label>
                <input
                  id="full-name"
                  v-model="form.fullName"
                  name="fullName"
                  type="text"
                  autocomplete="name"
                  required
                  placeholder="Voor- en achternaam"
                  class="mt-1.5 h-11 w-full rounded-md border border-gray-300 px-3.5 text-sm text-gray-900"
                >
              </div>

              <div>
                <label for="email" class="block text-sm font-medium text-gray-800">
                  E-mailadres <span class="text-red-600">*</span>
                </label>
                <input
                  id="email"
                  v-model="form.email"
                  name="email"
                  type="email"
                  autocomplete="email"
                  required
                  placeholder="naam@voorbeeld.nl"
                  class="mt-1.5 h-11 w-full rounded-md border border-gray-300 px-3.5 text-sm text-gray-900"
                >
              </div>

              <div>
                <label for="phone" class="block text-sm font-medium text-gray-800">
                  Telefoonnummer <span class="text-xs font-normal text-gray-500">(optioneel)</span>
                </label>
                <input
                  id="phone"
                  v-model="form.phone"
                  name="phone"
                  type="tel"
                  autocomplete="tel"
                  placeholder="06 12345678"
                  class="mt-1.5 h-11 w-full rounded-md border border-gray-300 px-3.5 text-sm text-gray-900"
                >
              </div>
            </div>
          </section>

          <!-- Adresgegevens -->
          <section class="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
            <h2 class="text-base font-bold text-gray-900">2. Adresgegevens</h2>

            <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label for="address-line1" class="block text-sm font-medium text-gray-800">
                  Straat en huisnummer <span class="text-red-600">*</span>
                </label>
                <input
                  id="address-line1"
                  v-model="form.addressLine1"
                  name="addressLine1"
                  type="text"
                  autocomplete="address-line1"
                  required
                  placeholder="Bijv. Kerkstraat 12"
                  class="mt-1.5 h-11 w-full rounded-md border border-gray-300 px-3.5 text-sm text-gray-900"
                >
              </div>

              <div class="sm:col-span-2">
                <label for="address-line2" class="block text-sm font-medium text-gray-800">
                  Toevoeging / appartement <span class="text-xs font-normal text-gray-500">(optioneel)</span>
                </label>
                <input
                  id="address-line2"
                  v-model="form.addressLine2"
                  name="addressLine2"
                  type="text"
                  autocomplete="address-line2"
                  placeholder="Bijv. 2e verdieping of bedrijfsnaam"
                  class="mt-1.5 h-11 w-full rounded-md border border-gray-300 px-3.5 text-sm text-gray-900"
                >
              </div>

              <div>
                <label for="postal-code" class="block text-sm font-medium text-gray-800">
                  Postcode <span class="text-red-600">*</span>
                </label>
                <input
                  id="postal-code"
                  v-model="form.postalCode"
                  name="postalCode"
                  type="text"
                  autocomplete="postal-code"
                  required
                  placeholder="1234 AB"
                  class="mt-1.5 h-11 w-full rounded-md border border-gray-300 px-3.5 text-sm text-gray-900"
                >
              </div>

              <div>
                <label for="city" class="block text-sm font-medium text-gray-800">
                  Woonplaats <span class="text-red-600">*</span>
                </label>
                <input
                  id="city"
                  v-model="form.city"
                  name="city"
                  type="text"
                  autocomplete="address-level2"
                  required
                  placeholder="Amsterdam"
                  class="mt-1.5 h-11 w-full rounded-md border border-gray-300 px-3.5 text-sm text-gray-900"
                >
              </div>

              <div class="sm:col-span-2">
                <label for="country" class="block text-sm font-medium text-gray-800">
                  Land <span class="text-red-600">*</span>
                </label>
                <input
                  id="country"
                  v-model="form.country"
                  name="country"
                  type="text"
                  autocomplete="country-name"
                  required
                  class="mt-1.5 h-11 w-full rounded-md border border-gray-300 px-3.5 text-sm text-gray-900"
                >
              </div>

              <div class="sm:col-span-2">
                <label for="notes" class="block text-sm font-medium text-gray-800">
                  Opmerking <span class="text-xs font-normal text-gray-500">(optioneel)</span>
                </label>
                <textarea
                  id="notes"
                  v-model="form.notes"
                  name="notes"
                  rows="3"
                  placeholder="Eventuele voorkeuren of vragen over de maat..."
                  class="mt-1.5 w-full rounded-md border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900"
                />
              </div>
            </div>
          </section>

          <p v-if="submitError" role="alert" class="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
            {{ submitError }}
          </p>

          <button
            type="submit"
            :disabled="isSubmitting"
            class="flex h-12 w-full items-center justify-center rounded-md bg-gray-900 px-6 text-sm font-semibold text-white transition-colors hover:bg-gray-800 disabled:opacity-60"
          >
            {{ isSubmitting ? 'Bestelling wordt verstuurd...' : 'Bestelling plaatsen (geen betaling)' }}
          </button>
        </form>
      </div>

      <!-- Besteloverzicht rechts -->
      <aside class="lg:col-span-5">
        <div class="sticky top-24 rounded-xl border border-gray-200 bg-gray-50 p-5 sm:p-6">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-bold text-gray-900">Jouw bestelling ({{ itemCount }})</h2>
            <NuxtLink to="/winkelwagen" class="text-xs font-medium text-blue-700 hover:underline">
              Wijzigen
            </NuxtLink>
          </div>

          <ul class="mt-4 divide-y divide-gray-200">
            <li
              v-for="entry in items"
              :key="`${entry.shoe.sku}-${entry.size}`"
              class="flex items-start gap-3 py-3.5 first:pt-0"
            >
              <img
                :src="entry.shoe.images[0]?.url"
                :alt="entry.shoe.images[0]?.alt"
                class="h-14 w-18 shrink-0 rounded border border-gray-200 object-cover"
              >
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold text-gray-900">
                  {{ entry.shoe.brand.name }} — {{ entry.shoe.name }}
                </p>
                <p class="mt-0.5 text-xs text-gray-600">
                  <span class="font-mono font-medium text-gray-800">{{ entry.shoe.sku }}</span>
                  · Maat EU {{ entry.size }} · Aantal: {{ entry.quantity }}
                </p>
              </div>
              <span class="shrink-0 text-sm font-semibold text-gray-900">
                {{ formatPrice(entry.shoe.price * entry.quantity) }}
              </span>
            </li>
          </ul>

          <dl class="mt-4 space-y-2 border-t border-gray-200 pt-4 text-sm">
            <div class="flex justify-between">
              <dt class="text-gray-600">Betaling nu</dt>
              <dd class="font-semibold text-emerald-700">€ 0,00 (geen betaling)</dd>
            </div>
            <div class="flex justify-between text-base font-bold text-gray-900">
              <dt>Totaalwaarde artikelen</dt>
              <dd>{{ formatPrice(subtotal) }}</dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  </div>
</template>
