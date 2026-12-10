import type {
  Brand,
  CatalogFilters,
  Category,
  PaginatedShoes,
  ShoeGender,
  ShoeItem,
} from '#shared/types/shop'
import { MOCK_BRANDS, MOCK_CATEGORIES, MOCK_SHOES } from '~/data/mockCatalog'

export const GENDER_LABELS: Record<ShoeGender, string> = {
  heren: 'Heren',
  dames: 'Dames',
  unisex: 'Unisex',
  kinderen: 'Kinderen',
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

export function useCatalog() {
  const { isStrapiEnabled, fetchCollection, normalizeStrapiBrand, normalizeStrapiCategory, normalizeStrapiShoe } =
    useStrapi()

  // Gecachete basislijsten zodat we niet onnodig requests stapelen
  const shoesCache = useState<ShoeItem[] | null>('catalog-shoes', () => null)
  const brandsCache = useState<Brand[] | null>('catalog-brands', () => null)
  const categoriesCache = useState<Category[] | null>('catalog-categories', () => null)

  async function loadAllBrands(): Promise<Brand[]> {
    if (brandsCache.value) return brandsCache.value
    if (isStrapiEnabled.value) {
      try {
        const list = await fetchCollection<Brand>(
          'brands',
          { 'pagination[pageSize]': 250, sort: 'name:asc' },
          normalizeStrapiBrand,
        )
        if (list.length > 0) {
          brandsCache.value = list
          return list
        }
      } catch (err) {
        console.warn('[SchoenPlein] Kon merken niet laden uit Strapi, val terug op mockdata.', err)
      }
    }
    const sorted = [...MOCK_BRANDS].sort((a, b) => a.name.localeCompare(b.name, 'nl'))
    brandsCache.value = sorted
    return sorted
  }

  async function loadAllCategories(): Promise<Category[]> {
    if (categoriesCache.value) return categoriesCache.value
    if (isStrapiEnabled.value) {
      try {
        const list = await fetchCollection<Category>(
          'categories',
          { 'pagination[pageSize]': 100, sort: 'name:asc' },
          normalizeStrapiCategory,
        )
        if (list.length > 0) {
          categoriesCache.value = list
          return list
        }
      } catch (err) {
        console.warn('[SchoenPlein] Kon categorieën niet laden uit Strapi, val terug op mockdata.', err)
      }
    }
    categoriesCache.value = MOCK_CATEGORIES
    return MOCK_CATEGORIES
  }

  async function loadAllShoes(): Promise<ShoeItem[]> {
    if (shoesCache.value) return shoesCache.value
    if (isStrapiEnabled.value) {
      try {
        const list = await fetchCollection<ShoeItem>(
          'shoes',
          {
            populate: '*',
            'pagination[pageSize]': 250,
            sort: 'createdAt:desc',
          },
          normalizeStrapiShoe,
        )
        if (list.length > 0) {
          shoesCache.value = list
          return list
        }
      } catch (err) {
        console.warn('[SchoenPlein] Kon schoenen niet laden uit Strapi, val terug op mockdata.', err)
      }
    }
    shoesCache.value = MOCK_SHOES
    return MOCK_SHOES
  }

  async function getShoes(filters: CatalogFilters = {}): Promise<PaginatedShoes> {
    const all = await loadAllShoes()
    let filtered = [...all]

    if (filters.q?.trim()) {
      const needle = filters.q.trim().toLowerCase()
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(needle) ||
          item.sku.toLowerCase().includes(needle) ||
          item.brand.name.toLowerCase().includes(needle) ||
          item.category.name.toLowerCase().includes(needle) ||
          item.color.toLowerCase().includes(needle),
      )
    }

    if (filters.brand) {
      filtered = filtered.filter((item) => item.brand.slug === filters.brand)
    }

    if (filters.category) {
      filtered = filtered.filter((item) => item.category.slug === filters.category)
    }

    if (filters.gender) {
      // Bij 'heren' of 'dames' tonen we ook 'unisex' modellen zodat het aanbod klopt
      if (filters.gender === 'heren' || filters.gender === 'dames') {
        filtered = filtered.filter((item) => item.gender === filters.gender || item.gender === 'unisex')
      } else {
        filtered = filtered.filter((item) => item.gender === filters.gender)
      }
    }

    if (filters.size) {
      const targetSize = Number(filters.size)
      filtered = filtered.filter((item) => item.sizes.includes(targetSize))
    }

    if (filters.minPrice != null) {
      filtered = filtered.filter((item) => item.price >= filters.minPrice!)
    }

    if (filters.maxPrice != null) {
      filtered = filtered.filter((item) => item.price <= filters.maxPrice!)
    }

    switch (filters.sort || 'newest') {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price)
        break
      case 'brand-asc':
        filtered.sort((a, b) => a.brand.name.localeCompare(b.brand.name, 'nl') || a.name.localeCompare(b.name, 'nl'))
        break
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name, 'nl'))
        break
      case 'newest':
      default:
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
    }

    const pageSize = filters.pageSize ?? 12
    const total = filtered.length
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const page = Math.min(Math.max(1, filters.page ?? 1), totalPages)
    const start = (page - 1) * pageSize

    return {
      items: filtered.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      totalPages,
    }
  }

  async function getShoeBySlug(slug: string): Promise<ShoeItem | null> {
    const all = await loadAllShoes()
    return all.find((item) => item.slug === slug) ?? null
  }

  async function getBrandBySlug(slug: string): Promise<Brand | null> {
    const all = await loadAllBrands()
    return all.find((b) => b.slug === slug) ?? null
  }

  async function getCategoryBySlug(slug: string): Promise<Category | null> {
    const all = await loadAllCategories()
    return all.find((c) => c.slug === slug) ?? null
  }

  async function getRelatedShoes(shoe: ShoeItem, limit = 4): Promise<ShoeItem[]> {
    const all = await loadAllShoes()
    const scored = all
      .filter((item) => item.id !== shoe.id)
      .map((item) => {
        let score = 0
        if (item.brand.slug === shoe.brand.slug) score += 2
        if (item.category.slug === shoe.category.slug) score += 2
        if (item.gender === shoe.gender) score += 1
        return { item, score }
      })
      .sort((a, b) => b.score - a.score)

    return scored.slice(0, limit).map((s) => s.item)
  }

  async function getBrandCounts(): Promise<Record<string, number>> {
    const all = await loadAllShoes()
    const counts: Record<string, number> = {}
    for (const shoe of all) {
      counts[shoe.brand.slug] = (counts[shoe.brand.slug] || 0) + 1
    }
    return counts
  }

  async function getCategoryCounts(): Promise<Record<string, number>> {
    const all = await loadAllShoes()
    const counts: Record<string, number> = {}
    for (const shoe of all) {
      counts[shoe.category.slug] = (counts[shoe.category.slug] || 0) + 1
    }
    return counts
  }

  async function getAllAvailableSizes(): Promise<number[]> {
    const all = await loadAllShoes()
    const set = new Set<number>()
    for (const shoe of all) {
      for (const s of shoe.sizes) set.add(s)
    }
    return Array.from(set).sort((a, b) => a - b)
  }

  return {
    isStrapiEnabled,
    loadAllBrands,
    loadAllCategories,
    loadAllShoes,
    getShoes,
    getShoeBySlug,
    getBrandBySlug,
    getCategoryBySlug,
    getRelatedShoes,
    getBrandCounts,
    getCategoryCounts,
    getAllAvailableSizes,
    formatPrice,
  }
}
