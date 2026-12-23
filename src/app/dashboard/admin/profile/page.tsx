import { PageHeader } from "@/components/dashboard/PageHeader"
import { ProfileForm } from "@/components/dashboard/ProfileForm"

export default function AdminProfilePage() {
  return (
    <>
      <PageHeader
        title="Profile"
        description="Manage your admin account details and profile picture."
      />
      <ProfileForm />
    </>
  )
}
