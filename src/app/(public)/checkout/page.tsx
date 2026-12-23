import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthLoading } from "@/components/auth/AuthCard"
import { CheckoutForm } from "@/components/checkout/CheckoutForm"

export const metadata: Metadata = {
  title: "Checkout",
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<AuthLoading message="Loading checkout..." />}>
      <CheckoutForm />
    </Suspense>
  )
}
