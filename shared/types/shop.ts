export type ShoeGender = 'heren' | 'dames' | 'unisex' | 'kinderen'

export interface Brand {
  id: string
  slug: string
  name: string
  country: string
  description: string
  featured?: boolean
}

export interface Category {
  id: string
  slug: string
  name: string
  description: string
  featured?: boolean
}

export interface ShoeImage {
  url: string
  alt: string
  label?: string
}

export interface ShoeItem {
  /** Interne ID (bij Strapi v5: documentId) */
  id: string
  /** Unieke zichtbare artikelcode, bijv. SP-NKE-001 */
  sku: string
  slug: string
  name: string
  brand: Brand
  category: Category
  gender: ShoeGender
  price: number
  originalPrice?: number
  color: string
  material: string
  sizes: number[]
  shortDescription: string
  description: string
  images: ShoeImage[]
  featured?: boolean
  isNew?: boolean
  inStock: boolean
  createdAt: string
}

export type ShoeSortOption =
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'brand-asc'
  | 'name-asc'

export interface CatalogFilters {
  q?: string
  brand?: string
  category?: string
  gender?: ShoeGender | ''
  size?: number | null
  minPrice?: number | null
  maxPrice?: number | null
  sort?: ShoeSortOption
  page?: number
  pageSize?: number
}

export interface PaginatedShoes {
  items: ShoeItem[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface CartItem {
  shoe: ShoeItem
  size: number
  quantity: number
}

export interface CheckoutCustomer {
  fullName: string
  email: string
  phone?: string
  addressLine1: string
  addressLine2?: string
  postalCode: string
  city: string
  country: string
  notes?: string
}

export interface OrderLineItem {
  sku: string
  shoeId: string
  name: string
  brand: string
  size: number
  quantity: number
  unitPrice: number
}

export interface OrderPayload {
  customer: CheckoutCustomer
  items: OrderLineItem[]
  totalAmount: number
}

export interface OrderConfirmation {
  orderNumber: string
  source: 'strapi' | 'mock'
  customer: CheckoutCustomer
  items: OrderLineItem[]
  totalAmount: number
  createdAt: string
}
