import { Star } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function AdminReviewsPage() {
  return (
    <>
      <PageHeader
        title="Reviews"
        description="Moderate buyer reviews across the marketplace."
      />
      <PlaceholderPage title="Reviews" icon={Star} />
    </>
  )
}
