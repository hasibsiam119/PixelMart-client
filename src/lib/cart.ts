import { apiFetch, ApiError } from "@/lib/api"

// Backend cart is the source of truth. Prices always come from the server.
export type OrderItem = {
  productId: string
  name: string
  thumbnail: string
  fileType: string
  sellerName: string
  originalPrice: number
  price: number
  sellerId?: string
}

export type OrderSummary = {
  items: OrderItem[]
  subtotal: number
  discount: number
  total: number
  currency: string
}

export type CheckoutSession = {
  orderId: string
  url: string
}

type CartResponse = {
  message?: string
  data: OrderSummary
}

const CART_EVENT = "pixelmart:cart-change"

export function notifyCartChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CART_EVENT))
  }
}

export function subscribeToCart(listener: () => void) {
  window.addEventListener(CART_EVENT, listener)
  return () => window.removeEventListener(CART_EVENT, listener)
}

export async function fetchCart(): Promise<OrderSummary> {
  const result = await apiFetch<{ data: OrderSummary }>("/cart")
  return result.data
}

export async function addToCart(productId: string): Promise<CartResponse> {
  const result = await apiFetch<CartResponse>("/cart", {
    method: "POST",
    body: JSON.stringify({ productId }),
  })
  notifyCartChanged()
  return result
}

export async function removeFromCart(productId: string): Promise<CartResponse> {
  const result = await apiFetch<CartResponse>(
    `/cart/${encodeURIComponent(productId)}`,
    { method: "DELETE" }
  )
  notifyCartChanged()
  return result
}

export async function previewOrder(productIds: string[]): Promise<OrderSummary> {
  const result = await apiFetch<{ data: OrderSummary }>("/orders/preview", {
    method: "POST",
    body: JSON.stringify({ productIds }),
  })
  return result.data
}

export async function checkoutOrder(
  productIds: string[]
): Promise<CheckoutSession> {
  const result = await apiFetch<{ data: CheckoutSession }>("/orders/checkout", {
    method: "POST",
    body: JSON.stringify({ productIds }),
  })
  return result.data
}

/** Start checkout for the buyer's saved cart using the backend cart endpoint. */
export async function checkoutCart(): Promise<CheckoutSession> {
  const result = await apiFetch<{ data: CheckoutSession }>("/cart/checkout", {
    method: "POST",
  })
  return result.data
}

/** Best-effort cleanup of cart items that belong to a paid order. */
export async function clearCartItems(productIds: string[]) {
  let changed = false

  await Promise.all(
    productIds.map(async (productId) => {
      try {
        await apiFetch(`/cart/${encodeURIComponent(productId)}`, {
          method: "DELETE",
        })
        changed = true
      } catch (error) {
        // A buy-now item may not be in the cart: ignore missing items.
        if (!(error instanceof ApiError) || error.status !== 404) {
          console.error("Could not clear cart item:", error)
        }
      }
    })
  )

  if (changed) notifyCartChanged()
}
