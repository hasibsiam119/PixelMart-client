import { Users } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage"

export default function AdminUsersPage() {
  return (
    <>
      <PageHeader
        title="Users"
        description="Manage all buyer and seller accounts on PixelMart."
      />
      <PlaceholderPage title="Users" icon={Users} />
    </>
  )
}
