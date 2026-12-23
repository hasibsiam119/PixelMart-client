import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthLoading } from "@/components/auth/AuthCard"
import { PaymentSuccess } from "@/components/payment/PaymentSuccess"

export const metadata: Metadata = {
  title: "Payment Success",
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<AuthLoading message="Loading payment details..." />}>
      <PaymentSuccess />
    </Suspense>
  )
}
