import { CirclePlus } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function SellerAddProductPage() {
  return (
    <>
      <PageHeader
        title="Add Product"
        description="Create a new listing with pricing, files and details."
      />
      <PlaceholderPage title="Add Product" icon={CirclePlus} />
    </>
  )
}
