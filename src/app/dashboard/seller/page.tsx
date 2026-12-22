"use client"

import {
  CircleCheck,
  CircleX,
  Clock,
  Package,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { StatCard } from "@/components/dashboard/StatCard"
import { authClient } from "@/lib/auth-client"

// Stat cards for sellers — values are placeholders until real data is wired up.
const sellerStats = [
  { label: "Total Products", icon: Package },
  { label: "Approved", icon: CircleCheck },
  { label: "Pending", icon: Clock },
  { label: "Rejected", icon: CircleX },
  { label: "Total Sales", icon: TrendingUp },
  { label: "Estimated Earnings", icon: Wallet },
  { label: "Average Rating", icon: Star },
]

export default function SellerOverviewPage() {
  const { data: session } = authClient.useSession()
  const firstName = session?.user?.name?.split(" ")[0] || "there"

  return (
    <>
      <PageHeader
        title="Seller Overview"
        description={`Welcome back, ${firstName}! Here is a quick look at your store's performance.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {sellerStats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value="--"
            icon={stat.icon}
          />
        ))}
      </div>
    </>
  )
}
