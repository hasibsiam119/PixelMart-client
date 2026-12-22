import { Wallet } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function SellerEarningsPage() {
  return (
    <>
      <PageHeader
        title="Earnings"
        description="See your payout summary and available balance."
      />
      <PlaceholderPage title="Earnings" icon={Wallet} />
    </>
  )
}
