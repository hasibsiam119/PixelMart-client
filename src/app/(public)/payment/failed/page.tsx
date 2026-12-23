import type { Metadata } from "next"

import { PaymentFailed } from "@/components/payment/PaymentFailed"

export const metadata: Metadata = {
  title: "Payment Failed",
}

export default function PaymentFailedPage() {
  return <PaymentFailed />
}
