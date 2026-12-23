// Lightweight cart stored in localStorage as an array of product ids.
// Prices are never stored or calculated on the client.

const CART_KEY = "pixelmart_cart"
const CART_EVENT = "pixelmart:cart-change"

function normalize(value: unknown): string[] {
  if (!Array.isArray(value)) return []

  const ids = value.filter(
    (id): id is string => typeof id === "string" && id.trim() !== ""
  )

  return [...new Set(ids.map((id) => id.trim()))]
}

export function getCart(): string[] {
  if (typeof window === "undefined") return []

  try {
    return normalize(JSON.parse(window.localStorage.getItem(CART_KEY) ?? "[]"))
  } catch {
    return []
  }
}

function saveCart(ids: string[]) {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(ids))
  } catch {
    // Storage can be unavailable in private browsing; the UI still updates.
  }
  window.dispatchEvent(new Event(CART_EVENT))
}

export function addToCart(productId: string) {
  const cart = getCart()
  if (cart.includes(productId)) return
  saveCart([...cart, productId])
}

export function removeFromCart(productId: string) {
  saveCart(getCart().filter((id) => id !== productId))
}

export function clearCart() {
  saveCart([])
}

/** Listen for cart changes in this tab and other tabs. */
export function subscribeToCart(listener: () => void) {
  window.addEventListener(CART_EVENT, listener)
  window.addEventListener("storage", listener)

  return () => {
    window.removeEventListener(CART_EVENT, listener)
    window.removeEventListener("storage", listener)
  }
}
