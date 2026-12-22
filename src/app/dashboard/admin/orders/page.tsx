import { ShoppingCart } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function AdminOrdersPage() {
  return (
    <>
      <PageHeader
        title="Orders"
        description="Monitor all orders placed on PixelMart."
      />
      <PlaceholderPage title="Orders" icon={ShoppingCart} />
    </>
  )
}
