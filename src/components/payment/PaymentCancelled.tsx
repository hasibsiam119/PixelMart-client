"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Ban, Compass, ShoppingCart } from "lucide-react"

import { PaymentStatusCard } from "@/components/payment/PaymentStatusCard"
import { Button } from "@/components/ui/button"

export function PaymentCancelled() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("order_id")?.trim()

  return (
    <PaymentStatusCard
      icon={Ban}
      tone="warning"
      eyebrow="Checkout cancelled"
      title="Your payment was cancelled"
      description="No payment was taken and your order was not placed. Your cart is still saved, so you can pick up right where you left off."
      actions={
        <>
          <Button render={<Link href="/checkout" />} nativeButton={false}>
            <ShoppingCart data-icon="inline-start" aria-hidden="true" />
            Return to Cart
          </Button>
          <Button
            variant="outline"
            render={<Link href="/explore" />}
            nativeButton={false}
          >
            <Compass data-icon="inline-start" aria-hidden="true" />
            Explore Products
          </Button>
        </>
      }
    >
      {orderId ? (
        <p className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground">
          <span className="shrink-0">Order reference</span>
          <span
            className="truncate font-mono font-medium text-foreground"
            title={orderId}
          >
            {orderId}
          </span>
        </p>
      ) : null}
    </PaymentStatusCard>
  )
}
