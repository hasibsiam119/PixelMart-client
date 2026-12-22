import { UserRound } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function BuyerProfilePage() {
  return (
    <>
      <PageHeader
        title="Profile"
        description="Manage your account details and profile picture."
      />
      <PlaceholderPage title="Profile" icon={UserRound} />
    </>
  )
}
