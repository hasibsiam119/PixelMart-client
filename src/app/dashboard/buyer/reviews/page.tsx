import { Star } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function BuyerReviewsPage() {
  return (
    <>
      <PageHeader
        title="My Reviews"
        description="See and manage the reviews you have written."
      />
      <PlaceholderPage title="My Reviews" icon={Star} />
    </>
  )
}
