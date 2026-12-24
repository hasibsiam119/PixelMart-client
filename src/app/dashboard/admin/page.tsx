"use client"

import {
  BadgeCheck,
  CircleAlert,
  Clock,
  Package,
  ShoppingBag,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react"
import { motion } from "motion/react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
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

type AdminOverview = {
  totalUsers: number
  totalSellers: number
  totalBuyers: number
  totalProducts: number
  pendingProducts: number
  pendingSellers: number
  pendingApprovals: number
  totalOrders: number
  grossRevenue: number
  monthly: { month: string; orders: number; revenue: number }[]
  registrations: { month: string; count: number }[]
  categoryDistribution: { name: string; count: number }[]
}

const STATS = [
  { key: "totalUsers", label: "Total Users", icon: Users },
  { key: "totalSellers", label: "Total Sellers", icon: Store },
  { key: "totalBuyers", label: "Total Buyers", icon: ShoppingBag },
  { key: "totalProducts", label: "Total Products", icon: Package },
  { key: "pendingApprovals", label: "Pending Approvals", icon: Clock },
  { key: "totalOrders", label: "Total Orders", icon: ShoppingCart },
  { key: "grossRevenue", label: "Verified Revenue", icon: BadgeCheck },
] as const

const PIE_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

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

function AdminOverviewSkeleton() {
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
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="h-80 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}

export default function AdminOverviewPage() {
  const { data: session } = authClient.useSession()
  const firstName = session?.user?.name?.split(" ")[0] || "there"
  const { data, loading, error, reload } =
    useOverview<AdminOverview>("/dashboard/admin")

  const hasOrdersData = data?.monthly.some((item) => item.orders !== 0) ?? false
  const hasRevenueData =
    data?.monthly.some((item) => item.revenue !== 0) ?? false
  const hasRegistrationsData =
    data?.registrations.some((item) => item.count !== 0) ?? false
  const hasCategoryData =
    data?.categoryDistribution.some((item) => item.count !== 0) ?? false

  return (
    <>
      <PageHeader
        title="Admin Overview"
        description={`Welcome back, ${firstName}! Here is a quick look at the PixelMart marketplace.`}
      />

      {loading ? (
        <AdminOverviewSkeleton />
      ) : error || !data ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-10 text-center shadow-sm">
          <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-medium text-foreground">
              Could not load the overview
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
                  stat.key === "grossRevenue"
                    ? formatPrice(data.grossRevenue)
                    : data[stat.key].toLocaleString()
                }
                subtext={
                  stat.key === "pendingApprovals"
                    ? `${data.pendingProducts} products, ${data.pendingSellers} seller applications`
                    : undefined
                }
                icon={stat.icon}
              />
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Monthly Sales">
              {hasOrdersData ? (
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
                      dataKey="orders"
                      name="Orders"
                      fill="var(--chart-1)"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChartNote />
              )}
            </ChartCard>

            <ChartCard title="Monthly Revenue">
              {hasRevenueData ? (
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
                      dataKey="revenue"
                      name="Revenue"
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

            <ChartCard title="User Registrations">
              {hasRegistrationsData ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.registrations}>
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
                      dataKey="count"
                      name="Registrations"
                      fill="var(--chart-1)"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChartNote />
              )}
            </ChartCard>

            <ChartCard title="Category Distribution">
              {hasCategoryData ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.categoryDistribution}
                      dataKey="count"
                      nameKey="name"
                      innerRadius="50%"
                      outerRadius="75%"
                      paddingAngle={2}
                    >
                      {data.categoryDistribution.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyChartNote />
              )}
            </ChartCard>
          </div>
        </motion.div>
      )}
    </>
  )
}
