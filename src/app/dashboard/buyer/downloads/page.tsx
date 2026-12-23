import { Download } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function BuyerDownloadsPage() {
  return (
    <>
      <PageHeader
        title="Downloads"
        description="Access and download the products you have purchased."
      />
      <PlaceholderPage title="Downloads" icon={Download} />
    </>
  )
}
