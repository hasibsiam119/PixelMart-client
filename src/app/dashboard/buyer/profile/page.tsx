import { PageHeader } from "@/components/dashboard/PageHeader"
import { ProfileForm } from "@/components/dashboard/ProfileForm"

export default function BuyerProfilePage() {
  return (
    <>
      <PageHeader
        title="Profile"
        description="Manage your account details and profile picture."
      />
      <ProfileForm />
    </>
  )
}
