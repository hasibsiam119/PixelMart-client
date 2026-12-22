import { ShoppingBag } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function BuyerPurchasesPage() {
  return (
    <>
      <PageHeader
        title="My Purchases"
        description="Download your purchased products and view your order history."
      />
      <PlaceholderPage title="My Purchases" icon={ShoppingBag} />
    </>
  )
}
