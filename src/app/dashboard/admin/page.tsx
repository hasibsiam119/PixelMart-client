"use client"

import {
  BadgeCheck,
  Clock,
  Package,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { StatCard } from "@/components/dashboard/StatCard"
import { authClient } from "@/lib/auth-client"

// Stat cards for admins — values are placeholders until real data is wired up.
const adminStats = [
  { label: "Total Users", icon: Users },
  { label: "Total Sellers", icon: Store },
  { label: "Total Buyers", icon: Users },
  { label: "Total Products", icon: Package },
  { label: "Pending Approvals", icon: Clock },
  { label: "Total Orders", icon: ShoppingCart },
  { label: "Verified Revenue", icon: BadgeCheck },
]

export default function AdminOverviewPage() {
  const { data: session } = authClient.useSession()
  const firstName = session?.user?.name?.split(" ")[0] || "there"

  return (
    <>
      <PageHeader
        title="Admin Overview"
        description={`Welcome back, ${firstName}! Here is a quick look at the PixelMart marketplace.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {adminStats.map((stat) => (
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
