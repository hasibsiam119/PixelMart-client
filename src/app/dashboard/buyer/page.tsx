"use client"

import { Download, ShoppingBag, Star, Wallet } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { StatCard } from "@/components/dashboard/StatCard"
import { authClient } from "@/lib/auth-client"

// Stat cards for buyers — values are placeholders until real data is wired up.
const buyerStats = [
  { label: "Total Purchases", icon: ShoppingBag },
  { label: "Total Spent", icon: Wallet },
  { label: "Downloadable Products", icon: Download },
  { label: "Total Reviews", icon: Star },
]

export default function BuyerOverviewPage() {
  const { data: session } = authClient.useSession()
  const firstName = session?.user?.name?.split(" ")[0] || "there"

  return (
    <>
      <PageHeader
        title="Buyer Overview"
        description={`Welcome back, ${firstName}! Here is a quick look at your purchases and reviews.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {buyerStats.map((stat) => (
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
