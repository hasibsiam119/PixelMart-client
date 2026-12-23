"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import {
  CircleAlert,
  CreditCard,
  ImageIcon,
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
import { authClient } from "@/lib/auth-client"
import {
  checkoutCart,
  checkoutOrder,
  fetchCart,
  previewOrder,
  removeFromCart,
  type OrderSummary,
} from "@/lib/cart"
import { formatPrice } from "@/lib/format"

type SessionUser = {
  id?: string
  role?: string
}

function CheckoutLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center gap-3 text-sm text-muted-foreground"
    >
      <LoaderCircle
        className="size-8 animate-spin text-primary"
        aria-hidden="true"
      />
      <span>Loading your order summary...</span>
    </div>
  )
}

export function CheckoutForm() {
  const searchParams = useSearchParams()
  const buyNowId = searchParams.get("productId")?.trim() ?? ""
  const isBuyNow = Boolean(buyNowId)

  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const user = session?.user as unknown as SessionUser | undefined
  const role = user?.role ?? "buyer"
  const isBuyer = Boolean(session) && role === "buyer"

  const [actionError, setActionError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const requestKey = `${isBuyNow ? `buy:${buyNowId}` : "cart"}|${user?.id ?? ""}|${reloadKey}`
  const [summaryState, setSummaryState] = useState<{
    key: string
    summary: OrderSummary
  } | null>(null)
  const [loadErrorState, setLoadErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasSummary = summaryState?.key === requestKey
  const summary = hasSummary ? summaryState.summary : null
  const loadError =
    loadErrorState?.key === requestKey ? loadErrorState.message : null
  const loading = isBuyer && !hasSummary && loadError === null

  const [removingId, setRemovingId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)

  // Load the server-calculated summary: buy-now preview or the buyer's cart.
  useEffect(() => {
    if (isSessionPending || !isBuyer) return

    let cancelled = false
    const request = isBuyNow ? previewOrder([buyNowId]) : fetchCart()

    request
      .then((data) => {
        if (cancelled) return
        setSummaryState({ key: requestKey, summary: data })
        setLoadErrorState(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setLoadErrorState({
          key: requestKey,
          message: err instanceof Error ? err.message : "Something went wrong",
        })
      })

    return () => {
      cancelled = true
    }
  }, [isSessionPending, isBuyer, isBuyNow, buyNowId, requestKey])

  const handleRemove = async (productId: string) => {
    if (removingId || isSubmitting) return

    setRemovingId(productId)
    setActionError(null)

    try {
      const result = await removeFromCart(productId)
      setSummaryState({ key: requestKey, summary: result.data })
      toast.success(result.message || "Product removed from cart")
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not remove the product."
      setActionError(message)
      toast.error(message)
    } finally {
      setRemovingId(null)
    }
  }

  const handleCheckout = async () => {
    if (submittingRef.current || !summary || summary.items.length === 0) return

    submittingRef.current = true
    setIsSubmitting(true)
    setActionError(null)

    try {
      // Cart checkout uses the saved server cart; Buy Now sends only the
      // selected product id. The backend calculates every amount.
      const sessionData = isBuyNow
        ? await checkoutOrder([buyNowId])
        : await checkoutCart()

      const checkoutUrl = sessionData?.url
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
      setActionError(message)
      toast.error(message)
    }
  }

  if (isSessionPending) {
    return (
      <section className="section-y">
        <div className="container">
          <CheckoutLoading />
        </div>
      </section>
    )
  }

  if (!session) {
    const callbackUrl = isBuyNow
      ? `/checkout?productId=${encodeURIComponent(buyNowId)}`
      : "/checkout"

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
                Log in to your buyer account to review your order and continue
                to secure checkout.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button
                  render={
                    <Link
                      href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                    />
                  }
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

  if (!isBuyer) {
    return (
      <section className="section-y">
        <div className="container">
          <Reveal className="mx-auto max-w-md">
            <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <CircleAlert className="size-8" aria-hidden="true" />
              </div>
              <h1 className="mt-5 text-3xl">Buyer accounts only</h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Checkout is only available to buyer accounts. Sellers and
                admins cannot purchase products.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button
                  render={<Link href="/dashboard" />}
                  nativeButton={false}
                >
                  Go to Dashboard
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

  if (loading) {
    return (
      <section className="section-y">
        <div className="container">
          <CheckoutLoading />
        </div>
      </section>
    )
  }

  if (loadError || !summary) {
    return (
      <section className="section-y">
        <div className="container">
          <Reveal className="mx-auto max-w-md">
            <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <CircleAlert className="size-8" aria-hidden="true" />
              </div>
              <h1 className="mt-5 text-3xl">
                {isBuyNow ? "Could not start checkout" : "Could not load cart"}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {loadError ?? "Something went wrong. Please try again."}
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Button onClick={() => setReloadKey((key) => key + 1)}>
                  Try again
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

  const items = summary.items

  return (
    <section className="section-y">
      <div className="container">
        <Reveal className="mx-auto max-w-5xl">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Secure checkout
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl">
              {isBuyNow ? "Complete your purchase" : "Your cart"}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {isBuyNow
                ? "Review your order summary before continuing to Stripe's secure checkout."
                : "Review the items in your cart and continue to Stripe when you are ready."}
            </p>
          </div>

          {items.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-border bg-card px-6 py-12 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <ShoppingBag className="size-7" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-xl">Your cart is empty</h2>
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
            <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xl">
                    {isBuyNow ? "Buy now" : "Order items"}
                  </h2>
                  <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <ul className="mt-5 divide-y divide-border rounded-2xl border border-border bg-background/50">
                  {items.map((item) => {
                    const hasDiscount = item.price < item.originalPrice

                    return (
                      <li
                        key={item.productId}
                        className="flex items-center gap-3 px-4 py-3.5"
                      >
                        <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted text-muted-foreground">
                          {item.thumbnail ? (
                            <Image
                              src={item.thumbnail}
                              alt=""
                              width={64}
                              height={64}
                              unoptimized
                              className="size-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="size-6" aria-hidden="true" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className="line-clamp-2 text-sm font-semibold text-foreground"
                            title={item.name}
                          >
                            {item.name}
                          </p>
                          <p className="mt-1 truncate text-xs text-muted-foreground">
                            {item.sellerName}
                            {item.fileType
                              ? ` · ${item.fileType.toUpperCase()}`
                              : ""}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-sm font-semibold text-foreground">
                            {formatPrice(item.price)}
                          </p>
                          {hasDiscount ? (
                            <p className="text-xs text-muted-foreground line-through">
                              {formatPrice(item.originalPrice)}
                            </p>
                          ) : null}
                        </div>

                        {!isBuyNow ? (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Remove ${item.name} from cart`}
                            onClick={() => handleRemove(item.productId)}
                            disabled={isSubmitting || removingId !== null}
                          >
                            {removingId === item.productId ? (
                              <LoaderCircle
                                className="animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Trash2 aria-hidden="true" />
                            )}
                          </Button>
                        ) : null}
                      </li>
                    )
                  })}
                </ul>

                <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                  <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  You will be redirected to Stripe to complete payment securely.
                </p>
              </div>

              <aside className="h-fit rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                <h2 className="text-xl">Order summary</h2>

                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="font-medium text-foreground">
                      {formatPrice(summary.subtotal)}
                    </dd>
                  </div>

                  {summary.discount > 0 ? (
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-muted-foreground">Discount</dt>
                      <dd className="font-medium text-emerald-700">
                        -{formatPrice(summary.discount)}
                      </dd>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                    <dt className="font-semibold text-foreground">
                      Final amount
                    </dt>
                    <dd className="text-xl font-bold text-foreground">
                      {formatPrice(summary.total)}
                    </dd>
                  </div>
                </dl>

                {actionError ? (
                  <div
                    role="alert"
                    className="mt-5 flex items-start gap-2.5 rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                  >
                    <CircleAlert
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <p>{actionError}</p>
                  </div>
                ) : null}

                <Button
                  size="lg"
                  className="mt-6 w-full"
                  onClick={handleCheckout}
                  disabled={isSubmitting || removingId !== null}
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
                      <CreditCard data-icon="inline-start" aria-hidden="true" />
                      {isBuyNow
                        ? "Pay now with Stripe"
                        : "Proceed to Checkout"}
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  className="mt-3 w-full"
                  render={<Link href="/explore" />}
                  nativeButton={false}
                >
                  <Package data-icon="inline-start" aria-hidden="true" />
                  Continue Shopping
                </Button>

                <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
                  Prices and totals are calculated securely on our server and
                  verified with Stripe.
                </p>
              </aside>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
