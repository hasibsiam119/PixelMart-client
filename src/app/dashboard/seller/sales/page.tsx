import { TrendingUp } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function SellerSalesPage() {
  return (
    <>
      <PageHeader
        title="Sales"
        description="Track every order and sale from your store."
      />
      <PlaceholderPage title="Sales" icon={TrendingUp} />
    </>
  )
}
