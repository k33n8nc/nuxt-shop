import type {
  Brand,
  Category,
  OrderConfirmation,
  OrderPayload,
  ShoeGender,
  ShoeImage,
  ShoeItem,
} from '#shared/types/shop'

/**
 * Normaliseert zowel Strapi v5 (platte objecten met documentId)
 * als Strapi v4 ({ id, attributes }) naar een enkel object.
 */
function unwrapEntry(entry: any): any {
  if (!entry) return null
  if (entry.data !== undefined) {
    return unwrapEntry(entry.data)
  }
  if (entry.attributes && typeof entry.attributes === 'object') {
    return {
      id: String(entry.documentId ?? entry.id ?? ''),
      ...entry.attributes,
    }
  }
  return {
    ...entry,
    id: String(entry.documentId ?? entry.id ?? ''),
  }
}

function unwrapCollection(response: any): any[] {
  const list = Array.isArray(response) ? response : response?.data
  if (!Array.isArray(list)) return []
  return list.map(unwrapEntry).filter(Boolean)
}

function resolveMediaUrl(baseUrl: string, rawUrl?: string): string {
  if (!rawUrl) return '/images/shoes/sneaker-slate-side.svg'
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://') || rawUrl.startsWith('/images/')) {
    return rawUrl
  }
  return `${baseUrl.replace(/\/$/, '')}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`
}

export function normalizeStrapiBrand(raw: any): Brand {
  const item = unwrapEntry(raw) || {}
  return {
    id: String(item.id || item.slug || ''),
    slug: String(item.slug || ''),
    name: String(item.name || 'Onbekend merk'),
    country: String(item.country || ''),
    description: String(item.description || ''),
    featured: Boolean(item.featured),
  }
}

export function normalizeStrapiCategory(raw: any): Category {
  const item = unwrapEntry(raw) || {}
  return {
    id: String(item.id || item.slug || ''),
    slug: String(item.slug || ''),
    name: String(item.name || 'Overig'),
    description: String(item.description || ''),
    featured: Boolean(item.featured),
  }
}

export function normalizeStrapiShoe(raw: any, baseUrl: string): ShoeItem {
  const item = unwrapEntry(raw) || {}
  const rawImages = unwrapCollection(item.images)
  const images: ShoeImage[] =
    rawImages.length > 0
      ? rawImages.map((img: any, index: number) => ({
          url: resolveMediaUrl(baseUrl, img.url),
          alt: String(img.alternativeText || `${item.name || 'Schoen'} afbeelding ${index + 1}`),
          label: img.caption || undefined,
        }))
      : [
          {
            url: '/images/shoes/sneaker-slate-side.svg',
            alt: `${item.name || 'Schoen'} placeholder`,
            label: 'Zijaanzicht',
          },
        ]

  const parsedSizes = Array.isArray(item.sizes)
    ? item.sizes.map((s: any) => Number(s)).filter((n: number) => !Number.isNaN(n))
    : typeof item.sizes === 'string'
      ? item.sizes
          .split(',')
          .map((s: string) => Number(s.trim()))
          .filter((n: number) => !Number.isNaN(n))
      : [38, 39, 40, 41, 42, 43, 44]

  const allowedGenders: ShoeGender[] = ['heren', 'dames', 'unisex', 'kinderen']
  const gender: ShoeGender = allowedGenders.includes(item.gender) ? item.gender : 'unisex'

  return {
    id: String(item.id || item.sku || item.slug || ''),
    sku: String(item.sku || `SP-${String(item.id || '000').toUpperCase()}`),
    slug: String(item.slug || ''),
    name: String(item.name || 'Naamloze schoen'),
    brand: normalizeStrapiBrand(item.brand),
    category: normalizeStrapiCategory(item.category),
    gender,
    price: Number(item.price ?? 0),
    originalPrice: item.originalPrice ? Number(item.originalPrice) : undefined,
    color: String(item.color || 'Standaard'),
    material: String(item.material || 'Onbekend'),
    sizes: parsedSizes,
    shortDescription: String(item.shortDescription || ''),
    description: String(item.description || item.shortDescription || ''),
    images,
    featured: Boolean(item.featured),
    isNew: Boolean(item.isNew),
    inStock: item.inStock !== false,
    createdAt: String(item.createdAt || new Date().toISOString()),
  }
}

export function useStrapi() {
  const config = useRuntimeConfig()
  const strapiUrl = computed(() => String(config.public.strapiUrl || '').replace(/\/$/, ''))
  const strapiToken = computed(() => String(config.public.strapiToken || ''))
  const isStrapiEnabled = computed(() => !config.public.useMockData && Boolean(strapiUrl.value))

  function getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (strapiToken.value) {
      headers.Authorization = `Bearer ${strapiToken.value}`
    }
    return headers
  }

  async function fetchCollection<T>(
    endpoint: string,
    query: Record<string, any> = {},
    normalizer?: (entry: any) => T,
  ): Promise<T[]> {
    if (!isStrapiEnabled.value) {
      return []
    }
    const response = await $fetch<any>(`${strapiUrl.value}/api/${endpoint}`, {
      headers: getHeaders(),
      query,
    })
    const entries = unwrapCollection(response)
    return normalizer ? entries.map(normalizer) : (entries as T[])
  }

  async function submitOrder(payload: OrderPayload): Promise<OrderConfirmation> {
    const now = new Date()
    const generatedOrderNumber = `ORD-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate(),
    ).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`

    if (isStrapiEnabled.value) {
      const response = await $fetch<any>(`${strapiUrl.value}/api/orders`, {
        method: 'POST',
        headers: getHeaders(),
        body: {
          data: {
            orderNumber: generatedOrderNumber,
            customerName: payload.customer.fullName,
            customerEmail: payload.customer.email,
            customerPhone: payload.customer.phone || '',
            addressLine1: payload.customer.addressLine1,
            addressLine2: payload.customer.addressLine2 || '',
            postalCode: payload.customer.postalCode,
            city: payload.customer.city,
            country: payload.customer.country,
            notes: payload.customer.notes || '',
            items: payload.items,
            totalAmount: payload.totalAmount,
            orderStatus: 'nieuw',
          },
        },
      })
      const saved = unwrapEntry(response)
      return {
        orderNumber: String(saved?.orderNumber || generatedOrderNumber),
        source: 'strapi',
        customer: payload.customer,
        items: payload.items,
        totalAmount: payload.totalAmount,
        createdAt: String(saved?.createdAt || now.toISOString()),
      }
    }

    // Mock mode: simuleer een korte verwerking zodat de volledige checkout-flow direct werkt
    await new Promise((resolve) => setTimeout(resolve, 350))
    return {
      orderNumber: generatedOrderNumber,
      source: 'mock',
      customer: payload.customer,
      items: payload.items,
      totalAmount: payload.totalAmount,
      createdAt: now.toISOString(),
    }
  }

  return {
    strapiUrl,
    isStrapiEnabled,
    fetchCollection,
    submitOrder,
    normalizeStrapiBrand,
    normalizeStrapiCategory,
    normalizeStrapiShoe: (raw: any) => normalizeStrapiShoe(raw, strapiUrl.value),
  }
}
