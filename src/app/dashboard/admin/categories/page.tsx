import { Tags } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function AdminCategoriesPage() {
  return (
    <>
      <PageHeader
        title="Categories"
        description="Organise products into marketplace categories."
      />
      <PlaceholderPage title="Categories" icon={Tags} />
    </>
  )
}
