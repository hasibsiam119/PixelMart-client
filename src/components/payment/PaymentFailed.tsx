"use client"

import Link from "next/link"
import { CircleAlert, Compass, RotateCcw, ShoppingBag } from "lucide-react"

import { PaymentStatusCard } from "@/components/payment/PaymentStatusCard"
import { Button } from "@/components/ui/button"

export function PaymentFailed() {
  return (
    <PaymentStatusCard
      icon={CircleAlert}
      tone="danger"
      eyebrow="Payment failed"
      title="Payment could not be confirmed"
      description="We couldn't confirm this payment, so your order was not completed. If you believe you were charged, please contact support with your order details."
      actions={
        <>
          <Button render={<Link href="/checkout" />} nativeButton={false}>
            <RotateCcw data-icon="inline-start" aria-hidden="true" />
            Try Again
          </Button>
          <Button
            variant="outline"
            render={<Link href="/dashboard/buyer/purchases" />}
            nativeButton={false}
          >
            <ShoppingBag data-icon="inline-start" aria-hidden="true" />
            My Purchases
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
    />
  )
}
