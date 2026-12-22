import { UserCheck } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function AdminSellersPage() {
  return (
    <>
      <PageHeader
        title="Seller Applications"
        description="Review and approve seller applications."
      />
      <PlaceholderPage title="Seller Applications" icon={UserCheck} />
    </>
  )
}
