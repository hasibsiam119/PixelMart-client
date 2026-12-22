import { Package } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function SellerProductsPage() {
  return (
    <>
      <PageHeader
        title="My Products"
        description="View and manage all the products in your store."
      />
      <PlaceholderPage title="My Products" icon={Package} />
    </>
  )
}
