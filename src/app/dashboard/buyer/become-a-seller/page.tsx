import { Store } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function BuyerBecomeSellerPage() {
  return (
    <>
      <PageHeader
        title="Become a Seller"
        description="Apply to start selling your digital products on PixelMart."
      />
      <PlaceholderPage title="Become a Seller" icon={Store} />
    </>
  )
}
