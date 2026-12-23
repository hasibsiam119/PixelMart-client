"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  CircleAlert,
  ImageIcon,
  Info,
  Percent,
  RefreshCw,
  TrendingUp,
  Wallet,
} from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { Pagination } from "@/components/dashboard/Pagination"
import { StatCard } from "@/components/dashboard/StatCard"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { apiFetch } from "@/lib/api"
import { formatDate, formatPrice } from "@/lib/format"
import type { PageResult } from "@/types/product"

const PAGE_SIZE = 10

type SellerSale = {
  orderId: string
  productId: string
  name: string
  thumbnail: string
  purchasedAt: string
  quantity: number
  grossSale: number
  commission: number
  netEarnings: number
}

type EarningsSummary = {
  totalGrossSales: number
  totalCommission: number
  totalNetEarnings: number
  totalSales: number
  totalItems: number
}

type EarningsResponse = PageResult<SellerSale> & {
  summary: EarningsSummary
}

export default function SellerEarningsPage() {
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const queryKey = `${page}|${reloadKey}`

  const [resultState, setResultState] = useState<{
    key: string
    history: SellerSale[]
    summary: EarningsSummary | null
    total: number
    totalPages: number
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasResult = resultState?.key === queryKey
  const history = hasResult ? resultState.history : []
  const summary = hasResult ? resultState.summary : null
  const total = hasResult ? resultState.total : 0
  const totalPages = hasResult ? resultState.totalPages : 0
  const error = errorState?.key === queryKey ? errorState.message : null
  const loading = !hasResult && error === null

  useEffect(() => {
    const controller = new AbortController()

    apiFetch<EarningsResponse>(
      `/seller/earnings?page=${page}&limit=${PAGE_SIZE}`,
      { signal: controller.signal }
    )
      .then((response) => {
        if (response.totalPages > 0 && page > response.totalPages) {
          setPage(response.totalPages)
          return
        }

        setResultState({
          key: queryKey,
          history: response.data ?? [],
          summary: response.summary ?? null,
          total: response.total ?? 0,
          totalPages: response.totalPages ?? 0,
        })
        setErrorState(null)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setErrorState({
          key: queryKey,
          message: err instanceof Error ? err.message : "Something went wrong",
        })
      })

    return () => controller.abort()
  }, [page, queryKey])

  return (
    <>
      <PageHeader
        title="Earnings"
        description="See your sales earnings and platform commission from paid orders."
        action={
          <Button
            type="button"
            variant="outline"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={loading}
          >
            <RefreshCw aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Gross Sales"
          value={summary ? formatPrice(summary.totalGrossSales) : "--"}
          icon={TrendingUp}
          loading={loading}
        />
        <StatCard
          label="Platform Commission (10%)"
          value={summary ? formatPrice(summary.totalCommission) : "--"}
          icon={Percent}
          loading={loading}
        />
        <StatCard
          label="Estimated Net Earnings (90%)"
          value={summary ? formatPrice(summary.totalNetEarnings) : "--"}
          icon={Wallet}
          loading={loading}
        />
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          Earnings are estimated from successfully paid orders. Automated
          payouts and withdrawals are not available yet.
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-card shadow-sm">
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3">Order ID</TableHead>
              <TableHead className="px-4 py-3">Product</TableHead>
              <TableHead className="px-4 py-3">Purchase Date</TableHead>
              <TableHead className="px-4 py-3">Quantity</TableHead>
              <TableHead className="px-4 py-3">Gross Sale</TableHead>
              <TableHead className="px-4 py-3">Commission</TableHead>
              <TableHead className="px-4 py-3">Net Earnings</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-14 rounded-md" />
                      <Skeleton className="h-4 w-36" />
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-8" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                </TableRow>
              ))
            ) : error ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div
                    role="alert"
                    className="mx-auto flex max-w-sm flex-col items-center gap-3"
                  >
                    <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                      <CircleAlert className="size-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Could not load earnings
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {error}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setReloadKey((key) => key + 1)}
                    >
                      Retry
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : history.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Wallet className="size-5" aria-hidden="true" />
                    </div>
                    <p className="font-medium text-foreground">
                      No earnings yet
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Earnings from paid orders will appear here.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              history.map((sale) => (
                <TableRow key={`${sale.orderId}-${sale.productId}`}>
                  <TableCell className="px-4 py-3">
                    <span
                      className="block max-w-32 truncate font-mono text-xs font-medium text-foreground"
                      title={sale.orderId}
                    >
                      #{sale.orderId}
                    </span>
                  </TableCell>

                  <TableCell className="px-4 py-3 whitespace-normal">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                        {sale.thumbnail ? (
                          <Image
                            src={sale.thumbnail}
                            alt={sale.name}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center text-muted-foreground">
                            <ImageIcon className="size-4" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <Link
                        href={`/products/${encodeURIComponent(sale.productId)}`}
                        className="line-clamp-2 max-w-56 text-sm font-medium text-foreground hover:text-primary"
                        title={sale.name}
                      >
                        {sale.name}
                      </Link>
                    </div>
                  </TableCell>

                  <TableCell className="px-4 py-3 text-muted-foreground">
                    {formatDate(sale.purchasedAt)}
                  </TableCell>

                  <TableCell className="px-4 py-3 font-medium text-foreground">
                    {sale.quantity}
                  </TableCell>

                  <TableCell className="px-4 py-3 font-medium text-foreground">
                    {formatPrice(sale.grossSale)}
                  </TableCell>

                  <TableCell className="px-4 py-3 text-muted-foreground">
                    {formatPrice(sale.commission)}
                  </TableCell>

                  <TableCell className="px-4 py-3 font-semibold text-emerald-700">
                    {formatPrice(sale.netEarnings)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
          disabled={loading || Boolean(error)}
        />
      </div>
    </>
  )
}
