"use client"

import Image from "next/image"
import Link from "next/link"
import {
  CircleAlert,
  Download,
  ImageIcon,
  ShoppingBag,
  Star,
  Wallet,
} from "lucide-react"
import { motion } from "motion/react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { StatCard } from "@/components/dashboard/StatCard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import { formatDate, formatPrice } from "@/lib/format"
import { useOverview } from "@/lib/useOverview"

type BuyerOverview = {
  totalPurchases: number
  totalSpent: number
  downloadableProducts: number
  totalReviews: number
  recentPurchases: {
    id: string
    total: number
    paidAt: string
    items: string[]
  }[]
  recentDownloads: {
    productId: string
    name: string
    thumbnail: string
    fileType: string
    lastDownloadedAt: string
  }[]
}

const STATS = [
  { key: "totalPurchases", label: "Total Purchases", icon: ShoppingBag },
  { key: "totalSpent", label: "Total Spent", icon: Wallet },
  {
    key: "downloadableProducts",
    label: "Downloadable Products",
    icon: Download,
  },
  { key: "totalReviews", label: "Total Reviews", icon: Star },
] as const

function relativeTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  const minutes = Math.floor((Date.now() - date.getTime()) / 60000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`

  return formatDate(value)
}

function BuyerOverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((stat) => (
          <StatCard
            key={stat.key}
            label={stat.label}
            value=""
            icon={stat.icon}
            loading
          />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  )
}

export default function BuyerOverviewPage() {
  const { data: session } = authClient.useSession()
  const firstName = session?.user?.name?.split(" ")[0] || "there"
  const { data, loading, error, reload } =
    useOverview<BuyerOverview>("/dashboard/buyer")

  return (
    <>
      <PageHeader
        title="Buyer Overview"
        description={`Welcome back, ${firstName}! Here is a quick look at your purchases and downloads.`}
      />

      {loading ? (
        <BuyerOverviewSkeleton />
      ) : error || !data ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-10 text-center shadow-sm">
          <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-medium text-foreground">
              Could not load your overview
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {error ?? "Something went wrong"}
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={reload}>
            Retry
          </Button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {STATS.map((stat) => (
              <StatCard
                key={stat.key}
                label={stat.label}
                value={
                  stat.key === "totalSpent"
                    ? formatPrice(data.totalSpent)
                    : data[stat.key].toLocaleString()
                }
                icon={stat.icon}
              />
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-border bg-card shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  Recent Purchases
                </h2>
                <Link
                  href="/dashboard/buyer/purchases"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  View all
                </Link>
              </div>

              {data.recentPurchases.length === 0 ? (
                <div className="flex flex-col items-center gap-2 p-10 text-center">
                  <p className="font-medium text-foreground">
                    No purchases yet
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Products you buy will show up here.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    render={<Link href="/explore" />}
                  >
                    Browse products
                  </Button>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {data.recentPurchases.map((purchase) => (
                    <li
                      key={purchase.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground">
                          #{purchase.id.slice(-8)}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {purchase.items.join(", ") || "—"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground">
                          {formatPrice(purchase.total)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(purchase.paidAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-border bg-card shadow-sm">
              <div className="border-b border-border px-5 py-4">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  Recently Accessed Downloads
                </h2>
              </div>

              {data.recentDownloads.length === 0 ? (
                <div className="flex flex-col items-center gap-2 p-10 text-center">
                  <p className="font-medium text-foreground">No downloads yet</p>
                  <p className="text-sm text-muted-foreground">
                    Files you download will appear here.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {data.recentDownloads.map((item) => (
                    <li
                      key={item.productId}
                      className="flex items-center gap-3 px-5 py-3"
                    >
                      <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
                        {item.thumbnail ? (
                          <Image
                            src={item.thumbnail}
                            alt={item.name}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          <ImageIcon className="size-5" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {item.name}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {relativeTime(item.lastDownloadedAt)}
                        </p>
                      </div>
                      <Badge variant="secondary" className="uppercase">
                        {item.fileType}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </motion.div>
      )}
    </>
  )
}
