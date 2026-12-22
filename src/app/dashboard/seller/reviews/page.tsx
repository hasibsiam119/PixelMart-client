import { Star } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function SellerReviewsPage() {
  return (
    <>
      <PageHeader
        title="Reviews"
        description="Read what buyers are saying about your products."
      />
      <PlaceholderPage title="Reviews" icon={Star} />
    </>
  )
}
