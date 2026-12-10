import type { CartItem, OrderConfirmation, ShoeItem } from '#shared/types/shop'

const CART_STORAGE_KEY = 'schoenplein_cart_v1'
const LAST_ORDER_STORAGE_KEY = 'schoenplein_last_order_v1'

export function useCart() {
  const items = useState<CartItem[]>('cart-items', () => [])
  const isHydrated = useState<boolean>('cart-hydrated', () => false)
  const isDrawerOpen = useState<boolean>('cart-drawer-open', () => false)

  function hydrate() {
    if (!import.meta.client || isHydrated.value) return
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          items.value = parsed
        }
      }
    } catch {
      // Negeer corrupte localStorage data
    } finally {
      isHydrated.value = true
    }
  }

  function persist() {
    if (!import.meta.client) return
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items.value))
    } catch {
      // Negeer quota fouten
    }
  }

  function addItem(shoe: ShoeItem, size: number, quantity = 1) {
    hydrate()
    const existing = items.value.find((entry) => entry.shoe.sku === shoe.sku && entry.size === size)
    if (existing) {
      existing.quantity += quantity
    } else {
      items.value.push({ shoe, size, quantity })
    }
    persist()
  }

  function updateQuantity(sku: string, size: number, quantity: number) {
    hydrate()
    if (quantity <= 0) {
      removeItem(sku, size)
      return
    }
    const target = items.value.find((entry) => entry.shoe.sku === sku && entry.size === size)
    if (target) {
      target.quantity = quantity
      persist()
    }
  }

  function removeItem(sku: string, size: number) {
    hydrate()
    items.value = items.value.filter((entry) => !(entry.shoe.sku === sku && entry.size === size))
    persist()
  }

  function clearCart() {
    items.value = []
    persist()
  }

  function openDrawer() {
    isDrawerOpen.value = true
  }

  function closeDrawer() {
    isDrawerOpen.value = false
  }

  const itemCount = computed(() => items.value.reduce((sum, entry) => sum + entry.quantity, 0))
  const subtotal = computed(() =>
    items.value.reduce((sum, entry) => sum + entry.shoe.price * entry.quantity, 0),
  )

  return {
    items,
    isHydrated,
    isDrawerOpen,
    itemCount,
    subtotal,
    hydrate,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    openDrawer,
    closeDrawer,
  }
}

export function useLastOrder() {
  const lastOrder = useState<OrderConfirmation | null>('last-order', () => null)

  function setLastOrder(order: OrderConfirmation) {
    lastOrder.value = order
    if (import.meta.client) {
      try {
        sessionStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(order))
      } catch {
        // ignore
      }
    }
  }

  function hydrateLastOrder() {
    if (!import.meta.client || lastOrder.value) return
    try {
      const raw = sessionStorage.getItem(LAST_ORDER_STORAGE_KEY)
      if (raw) {
        lastOrder.value = JSON.parse(raw)
      }
    } catch {
      // ignore
    }
  }

  return {
    lastOrder,
    setLastOrder,
    hydrateLastOrder,
  }
}
