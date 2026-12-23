"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ShoppingCart } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { fetchCart, subscribeToCart } from "@/lib/cart"

type SessionUser = {
  id?: string
  role?: string
}

/** Header cart icon with a live item count for signed-in buyers. */
export function CartNavLink() {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user as unknown as SessionUser | undefined
  const isBuyer = Boolean(session) && (user?.role ?? "buyer") === "buyer"

  const [cartState, setCartState] = useState<{
    userId?: string
    count: number
  }>({ count: 0 })

  useEffect(() => {
    if (isPending || !isBuyer) return

    let cancelled = false
    const userId = user?.id

    const load = () => {
      fetchCart()
        .then((cart) => {
          if (!cancelled) {
            setCartState({ userId, count: cart.items.length })
          }
        })
        .catch(() => {
          // Cart count is a nice-to-have; ignore API errors here.
        })
    }

    load()
    const unsubscribe = subscribeToCart(load)

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [isPending, isBuyer, user?.id])

  if (isPending || !isBuyer) return null

  const count = cartState.userId === user?.id ? cartState.count : 0

  return (
    <Link
      href="/checkout"
      aria-label={`Cart${count > 0 ? `, ${count} ${count === 1 ? "item" : "items"}` : ""}`}
      className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <ShoppingCart className="size-5" aria-hidden="true" />
      {count > 0 ? (
        <span className="absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-5 font-bold text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  )
}
