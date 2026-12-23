"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  CircleAlert,
  CreditCard,
  LoaderCircle,
  Lock,
  Package,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { Reveal } from "@/components/shared/Reveal"
import { Button } from "@/components/ui/button"
import { apiFetch } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { getCart, removeFromCart, subscribeToCart } from "@/lib/cart"

type CheckoutResponse = {
  data: {
    orderId: string
    url: string
  }
}

const NEXT_STEPS = [
  {
    title: "Secure Stripe checkout",
    description: "You will finish payment on Stripe's encrypted page.",
  },
  {
    title: "Instant verification",
    description:
      "We confirm your payment with Stripe before unlocking your order.",
  },
  {
    title: "Access your products",
    description: "Your purchases and downloads are ready right after payment.",
  },
]

function shortId(id: string) {
  return id.length > 8 ? id.slice(-8) : id
}

export function CheckoutForm() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()

  // null while the cart is being read from localStorage.
  const [cart, setCart] = useState<string[] | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submittingRef = useRef(false)

  useEffect(() => {
    const syncCart = () => setCart(getCart())
    syncCart()
    return subscribeToCart(syncCart)
  }, [])

  const handleRemove = (productId: string) => {
    if (isSubmitting) return
    setError(null)
    removeFromCart(productId)
  }

  const handleCheckout = async () => {
    if (submittingRef.current || !cart || cart.length === 0) return

    submittingRef.current = true
    setIsSubmitting(true)
    setError(null)

    try {
      // Only product ids are sent; the backend calculates every amount.
      const result = await apiFetch<CheckoutResponse>("/orders/checkout", {
        method: "POST",
        body: JSON.stringify({ productIds: cart }),
      })

      const checkoutUrl = result?.data?.url
      if (!checkoutUrl) {
        throw new Error("Checkout link was not returned. Please try again.")
      }

      let parsedUrl: URL
      try {
        parsedUrl = new URL(checkoutUrl)
      } catch {
        throw new Error("Checkout link is invalid. Please try again.")
      }

      if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
        throw new Error("Checkout link is invalid. Please try again.")
      }

      // Keep the button disabled while the browser navigates to Stripe.
      window.location.assign(parsedUrl.toString())
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not start checkout."
      submittingRef.current = false
      setIsSubmitting(false)
      setError(message)
      toast.error(message)
    }
  }

  const isLoading = isSessionPending || cart === null

  if (isLoading) {
    return (
      <section className="section-y">
        <div className="container">
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col items-center gap-3 text-sm text-muted-foreground"
          >
            <LoaderCircle
              className="size-8 animate-spin text-primary"
              aria-hidden="true"
            />
            <span>Loading your cart...</span>
          </div>
        </div>
      </section>
    )
  }

  if (!session) {
    return (
      <section className="section-y">
        <div className="container">
          <Reveal className="mx-auto max-w-md">
            <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Lock className="size-8" aria-hidden="true" />
              </div>
              <h1 className="mt-5 text-3xl">Sign in to checkout</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Log in to your PixelMart account to continue to secure checkout.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button
                  render={<Link href="/login?callbackUrl=%2Fcheckout" />}
                  nativeButton={false}
                >
                  Login to continue
                </Button>
                <Button
                  variant="outline"
                  render={<Link href="/explore" />}
                  nativeButton={false}
                >
                  Explore Products
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    )
  }

  const items = cart ?? []

  return (
    <section className="section-y">
      <div className="container">
        <Reveal className="mx-auto max-w-4xl">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Secure checkout
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl">
              Complete your purchase
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Review the items in your cart, then continue to Stripe to pay
              securely.
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl">Your cart</h2>
                <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                  {items.length} {items.length === 1 ? "item" : "items"}
                </span>
              </div>

              {items.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-border bg-background/60 px-5 py-10 text-center">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <ShoppingBag className="size-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg">Your cart is empty</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add a product to your cart before checking out.
                  </p>
                  <Button
                    className="mt-5"
                    render={<Link href="/explore" />}
                    nativeButton={false}
                  >
                    Explore Products
                  </Button>
                </div>
              ) : (
                <>
                  <ul className="mt-5 divide-y divide-border rounded-2xl border border-border bg-background/50">
                    {items.map((productId, index) => (
                      <li
                        key={productId}
                        className="flex items-center gap-3 px-4 py-3"
                      >
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <Package className="size-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-foreground">
                            Digital product {index + 1}
                          </p>
                          <p
                            className="truncate font-mono text-xs text-muted-foreground"
                            title={productId}
                          >
                            ID: {shortId(productId)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove product ${index + 1} from cart`}
                          onClick={() => handleRemove(productId)}
                          disabled={isSubmitting}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </li>
                    ))}
                  </ul>

                  {error ? (
                    <div
                      role="alert"
                      className="mt-5 flex items-start gap-2.5 rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                    >
                      <CircleAlert
                        className="mt-0.5 size-4 shrink-0"
                        aria-hidden="true"
                      />
                      <p>{error}</p>
                    </div>
                  ) : null}

                  <Button
                    size="lg"
                    className="mt-6 w-full"
                    onClick={handleCheckout}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        Redirecting to Stripe...
                      </>
                    ) : (
                      <>
                        <CreditCard
                          data-icon="inline-start"
                          aria-hidden="true"
                        />
                        Continue to secure checkout
                      </>
                    )}
                  </Button>

                  <p className="mt-4 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-muted-foreground">
                    <Lock
                      className="mt-0.5 size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    Payments are processed by Stripe. Prices and totals are
                    calculated securely on our server.
                  </p>
                </>
              )}
            </div>

            <aside className="h-fit rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <h2 className="text-lg">What happens next</h2>
              <ol className="mt-5 space-y-4">
                {NEXT_STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
