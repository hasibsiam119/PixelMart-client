import { UserRound } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function SellerProfilePage() {
  return (
    <>
      <PageHeader
        title="Profile"
        description="Manage your seller profile and account details."
      />
      <PlaceholderPage title="Profile" icon={UserRound} />
    </>
  )
}
