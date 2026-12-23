import { PageHeader } from "@/components/dashboard/PageHeader"
import { ProfileForm } from "@/components/dashboard/ProfileForm"
import { SellerPublicProfile } from "@/components/seller/SellerPublicProfile"

export default function SellerProfilePage() {
  return (
    <>
      <PageHeader
        title="Profile"
        description="Manage your seller profile and account details."
      />
      <div className="space-y-6">
        <ProfileForm />
        <SellerPublicProfile />
      </div>
    </>
  )
}
