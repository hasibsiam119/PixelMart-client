import { CreditCard } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function AdminPaymentsPage() {
  return (
    <>
      <PageHeader
        title="Payments"
        description="View verified payments and payout records."
      />
      <PlaceholderPage title="Payments" icon={CreditCard} />
    </>
  )
}
