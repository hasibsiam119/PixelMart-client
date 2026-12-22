import { Package } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function AdminProductsPage() {
  return (
    <>
      <PageHeader
        title="Products"
        description="Review and manage every product listed on the marketplace."
      />
      <PlaceholderPage title="Products" icon={Package} />
    </>
  )
}
