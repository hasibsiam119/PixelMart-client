"use client"

import Image from "next/image"
import {
  CircleAlert,
  CircleCheck,
  CircleX,
  Clock,
  ImageIcon,
  Package,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react"
import { motion } from "motion/react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { ChartCard } from "@/components/dashboard/ChartCard"
import { PageHeader } from "@/components/dashboard/PageHeader"
import { StatCard } from "@/components/dashboard/StatCard"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import { formatMonth, formatPrice } from "@/lib/format"
import { useOverview } from "@/lib/useOverview"

type SellerOverview = {
  totalProducts: number
  approvedProducts: number
  pendingProducts: number
  rejectedProducts: number
  totalSales: number
  grossSales: number
  commission: number
  estimatedEarnings: number
  averageRating: number
  monthly: { month: string; sales: number; earnings: number }[]
  bestSelling: {
    id: string
    name: string
    thumbnail: string
    price: number
    totalSales: number
  }[]
}

const STATS = [
  { key: "totalProducts", label: "Total Products", icon: Package },
  { key: "approvedProducts", label: "Approved", icon: CircleCheck },
  { key: "pendingProducts", label: "Pending", icon: Clock },
  { key: "rejectedProducts", label: "Rejected", icon: CircleX },
  { key: "totalSales", label: "Total Sales", icon: TrendingUp },
  { key: "estimatedEarnings", label: "Estimated Earnings", icon: Wallet },
  { key: "averageRating", label: "Average Rating", icon: Star },
] as const

const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--card)",
  fontSize: 12,
  color: "var(--foreground)",
}

const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 12 }

function EmptyChartNote() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
      No data yet
    </div>
  )
}

function SellerOverviewSkeleton() {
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
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  )
}

export default function SellerOverviewPage() {
  const { data: session } = authClient.useSession()
  const firstName = session?.user?.name?.split(" ")[0] || "there"
  const { data, loading, error, reload } =
    useOverview<SellerOverview>("/dashboard/seller")

  const hasSalesData = data?.monthly.some((item) => item.sales !== 0) ?? false
  const hasEarningsData =
    data?.monthly.some((item) => item.earnings !== 0) ?? false

  return (
    <>
      <PageHeader
        title="Seller Overview"
        description={`Welcome back, ${firstName}! Here is a quick look at your store's performance.`}
      />

      {loading ? (
        <SellerOverviewSkeleton />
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
                  stat.key === "estimatedEarnings"
                    ? formatPrice(data.estimatedEarnings)
                    : stat.key === "averageRating"
                      ? data.averageRating > 0
                        ? data.averageRating.toFixed(1)
                        : "No ratings yet"
                      : data[stat.key].toLocaleString()
                }
                icon={stat.icon}
              />
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Monthly Sales">
              {hasSalesData ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthly}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tickFormatter={formatMonth}
                      tick={AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      labelFormatter={(value) => formatMonth(String(value))}
                      cursor={{ fill: "var(--muted)", opacity: 0.5 }}
                    />
                    <Bar
                      dataKey="sales"
                      name="Sales"
                      fill="var(--chart-1)"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChartNote />
              )}
            </ChartCard>

            <ChartCard title="Monthly Earnings">
              {hasEarningsData ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthly}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="var(--border)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tickFormatter={formatMonth}
                      tick={AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      labelFormatter={(value) => formatMonth(String(value))}
                      formatter={(value) => formatPrice(Number(value))}
                    />
                    <Area
                      type="monotone"
                      dataKey="earnings"
                      name="Earnings"
                      stroke="var(--chart-2)"
                      fill="var(--chart-2)"
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChartNote />
              )}
            </ChartCard>
          </div>

          <section className="rounded-2xl border border-border bg-card shadow-sm">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-heading text-base font-semibold text-foreground">
                Best Selling Products
              </h2>
            </div>

            {data.bestSelling.length === 0 ? (
              <div className="flex flex-col items-center gap-2 p-10 text-center">
                <p className="font-medium text-foreground">
                  No best selling products yet
                </p>
                <p className="text-sm text-muted-foreground">
                  Products with sales will show up here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {data.bestSelling.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center gap-3 px-5 py-3"
                  >
                    <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
                      {product.thumbnail ? (
                        <Image
                          src={product.thumbnail}
                          alt={product.name}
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
                        {product.name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {product.totalSales.toLocaleString()} sold
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {formatPrice(product.price)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </motion.div>
      )}
    </>
  )
}
