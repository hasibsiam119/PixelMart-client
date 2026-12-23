import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthLoading } from "@/components/auth/AuthCard"
import { PaymentCancelled } from "@/components/payment/PaymentCancelled"

export const metadata: Metadata = {
  title: "Payment Cancelled",
}

export default function PaymentCancelledPage() {
  return (
    <Suspense fallback={<AuthLoading message="Loading payment details..." />}>
      <PaymentCancelled />
    </Suspense>
  )
}
