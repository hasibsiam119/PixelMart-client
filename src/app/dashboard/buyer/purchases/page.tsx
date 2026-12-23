"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  CircleAlert,
  Eye,
  ImageIcon,
  LoaderCircle,
  RefreshCw,
  ShoppingBag,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { Pagination } from "@/components/dashboard/Pagination"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { cn } from "@/lib/utils"
import type { BuyerOrder, BuyerOrderDetail } from "@/types/order"
import type { PageResult } from "@/types/product"

const PAGE_SIZE = 10

function formatStatus(value?: string | null) {
  if (!value) return "—"
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function statusBadgeClass(status: string) {
  if (status === "paid" || status === "completed") {
    return "border-emerald-200 bg-emerald-100 text-emerald-800"
  }
  if (status === "failed") {
    return "border-red-200 bg-red-100 text-red-800"
  }
  if (status === "pending") {
    return "border-amber-200 bg-amber-100 text-amber-800"
  }
  return "border-slate-200 bg-slate-100 text-slate-700"
}

function OrderStatusBadge({
  label,
  status,
}: {
  label: string
  status: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", statusBadgeClass(status))}
    >
      {label}
    </Badge>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm break-words text-foreground">{children}</dd>
    </div>
  )
}

export default function BuyerPurchasesPage() {
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const queryKey = `${page}|${reloadKey}`

  const [resultState, setResultState] = useState<{
    key: string
    orders: BuyerOrder[]
    total: number
    totalPages: number
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasCurrentResult = resultState?.key === queryKey
  const orders = hasCurrentResult ? resultState.orders : []
  const total = hasCurrentResult ? resultState.total : 0
  const totalPages = hasCurrentResult ? resultState.totalPages : 0
  const error = errorState?.key === queryKey ? errorState.message : null
  const loading = !hasCurrentResult && error === null

  // Order details dialog
  const [detailTarget, setDetailTarget] = useState<BuyerOrder | null>(null)
  const [detailOrder, setDetailOrder] = useState<BuyerOrderDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)
  const detailRequestRef = useRef(0)

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams()
    params.set("page", String(page))
    params.set("limit", String(PAGE_SIZE))

    apiFetch<PageResult<BuyerOrder>>(
      `/orders/my?${params.toString()}`,
      { signal: controller.signal }
    )
      .then((response) => {
        if (response.totalPages > 0 && page > response.totalPages) {
          setPage(response.totalPages)
          return
        }

        setResultState({
          key: queryKey,
          orders: response.data ?? [],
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

  const openDetails = async (order: BuyerOrder) => {
    const requestId = detailRequestRef.current + 1
    detailRequestRef.current = requestId
    setDetailTarget(order)
    setDetailOrder(null)
    setDetailError(null)
    setDetailLoading(true)

    try {
      const response = await apiFetch<{ data: BuyerOrderDetail }>(
        `/orders/${encodeURIComponent(order.id)}`
      )
      if (detailRequestRef.current !== requestId) return
      setDetailOrder(response.data)
    } catch (err: unknown) {
      if (detailRequestRef.current !== requestId) return
      const message =
        err instanceof Error ? err.message : "Could not load order details."
      setDetailError(message)
      toast.error(message)
    } finally {
      if (detailRequestRef.current === requestId) setDetailLoading(false)
    }
  }

  const closeDetails = () => {
    detailRequestRef.current += 1
    setDetailTarget(null)
    setDetailOrder(null)
    setDetailError(null)
    setDetailLoading(false)
  }

  return (
    <>
      <PageHeader
        title="My Purchases"
        description="View your order history, payment status and purchased products."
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

      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <Table className="min-w-[920px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3">Order ID</TableHead>
              <TableHead className="px-4 py-3">Purchase Date</TableHead>
              <TableHead className="px-4 py-3">Purchased Products</TableHead>
              <TableHead className="px-4 py-3">Total Amount</TableHead>
              <TableHead className="px-4 py-3">Payment Status</TableHead>
              <TableHead className="px-4 py-3">Order Status</TableHead>
              <TableHead className="px-4 py-3 text-right">Actions</TableHead>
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
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-14 rounded-md" />
                      <Skeleton className="h-4 w-36" />
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end">
                      <Skeleton className="h-7 w-24 rounded-full" />
                    </div>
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
                        Could not load purchases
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
            ) : orders.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <ShoppingBag className="size-5" aria-hidden="true" />
                    </div>
                    <p className="font-medium text-foreground">
                      No purchases yet
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Products you buy will appear here with their order and
                      payment details.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      render={<Link href="/explore" />}
                      nativeButton={false}
                    >
                      Explore Products
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => {
                const firstItem = order.items?.[0]
                const extraCount = Math.max((order.items?.length ?? 0) - 1, 0)

                return (
                  <TableRow key={order.id}>
                    <TableCell className="px-4 py-3">
                      <span
                        className="block max-w-32 truncate font-mono text-xs font-medium text-foreground"
                        title={order.id}
                      >
                        #{order.id}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>

                    <TableCell className="px-4 py-3 whitespace-normal">
                      {firstItem ? (
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                            {firstItem.thumbnail ? (
                              <Image
                                src={firstItem.thumbnail}
                                alt={firstItem.name}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <span className="flex h-full items-center justify-center text-muted-foreground">
                                <ImageIcon
                                  className="size-4"
                                  aria-hidden="true"
                                />
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p
                              className="max-w-52 truncate text-sm font-medium text-foreground"
                              title={firstItem.name}
                            >
                              {firstItem.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {extraCount > 0
                                ? `+${extraCount} more ${extraCount === 1 ? "product" : "products"}`
                                : `${order.items.length} ${order.items.length === 1 ? "product" : "products"}`}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>

                    <TableCell className="px-4 py-3 font-semibold text-foreground">
                      {formatPrice(order.total)}
                    </TableCell>

                    <TableCell className="px-4 py-3 whitespace-normal">
                      <OrderStatusBadge
                        label={formatStatus(order.paymentStatus)}
                        status={order.paymentStatus}
                      />
                    </TableCell>

                    <TableCell className="px-4 py-3 whitespace-normal">
                      <OrderStatusBadge
                        label={formatStatus(order.orderStatus)}
                        status={order.orderStatus}
                      />
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <div className="flex justify-end">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => void openDetails(order)}
                          disabled={detailLoading && detailTarget?.id === order.id}
                          aria-label={`View details for order ${order.id}`}
                        >
                          {detailLoading && detailTarget?.id === order.id ? (
                            <LoaderCircle
                              className="animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Eye aria-hidden="true" />
                          )}
                          View Details
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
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

      {/* Order details dialog */}
      <Dialog
        open={detailTarget !== null}
        onOpenChange={(open) => {
          if (!open) closeDetails()
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order details</DialogTitle>
            <DialogDescription>
              Order #{detailTarget?.id}
            </DialogDescription>
          </DialogHeader>

          {detailLoading ? (
            <div className="space-y-4" aria-busy="true">
              <div className="flex gap-2">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-28 w-full rounded-xl" />
            </div>
          ) : detailError ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-6 text-center"
            >
              <CircleAlert className="size-5 text-destructive" aria-hidden="true" />
              <div>
                <p className="font-medium text-foreground">
                  Could not load order details
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {detailError}
                </p>
              </div>
              {detailTarget ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void openDetails(detailTarget)}
                >
                  Retry
                </Button>
              ) : null}
            </div>
          ) : detailOrder ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <OrderStatusBadge
                  label={formatStatus(detailOrder.paymentStatus)}
                  status={detailOrder.paymentStatus}
                />
                <OrderStatusBadge
                  label={formatStatus(detailOrder.orderStatus)}
                  status={detailOrder.orderStatus}
                />
              </div>

              <dl className="grid gap-4 sm:grid-cols-2">
                <Detail label="Order ID">
                  <span className="font-mono text-xs break-all">
                    {detailOrder.id}
                  </span>
                </Detail>
                <Detail label="Purchase date">
                  {formatDate(detailOrder.createdAt)}
                </Detail>
                <Detail label="Paid date">
                  {detailOrder.paidAt ? formatDate(detailOrder.paidAt) : "—"}
                </Detail>
                <Detail label="Total amount">
                  {formatPrice(detailOrder.total)}
                </Detail>
              </dl>

              <div>
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Purchased products
                </h3>
                <ul className="mt-2 divide-y divide-border overflow-hidden rounded-xl border border-border">
                  {(detailOrder.items ?? []).map((item) => {
                    const hasDiscount = item.price < item.originalPrice

                    return (
                      <li
                        key={item.productId}
                        className="flex items-center gap-3 p-3"
                      >
                        <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                          {item.thumbnail ? (
                            <Image
                              src={item.thumbnail}
                              alt={item.name}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/products/${encodeURIComponent(item.productId)}`}
                            className="block truncate text-sm font-medium text-foreground hover:text-primary"
                            title={item.name}
                          >
                            {item.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {item.sellerName || "PixelMart seller"}
                            {item.fileType
                              ? ` · ${item.fileType.toUpperCase()}`
                              : ""}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-semibold text-foreground">
                            {formatPrice(item.price)}
                          </p>
                          {hasDiscount ? (
                            <p className="text-xs text-muted-foreground line-through">
                              {formatPrice(item.originalPrice)}
                            </p>
                          ) : null}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm">
                <dl className="space-y-2">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Subtotal</dt>
                    <dd className="font-medium text-foreground">
                      {formatPrice(detailOrder.subtotal)}
                    </dd>
                  </div>
                  {detailOrder.discount > 0 ? (
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">Discount</dt>
                      <dd className="font-medium text-emerald-700">
                        -{formatPrice(detailOrder.discount)}
                      </dd>
                    </div>
                  ) : null}
                  <div className="flex justify-between gap-3 border-t border-border pt-2">
                    <dt className="font-semibold text-foreground">Total</dt>
                    <dd className="font-bold text-foreground">
                      {formatPrice(detailOrder.total)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Transaction information
                </h3>
                {detailOrder.payment ? (
                  <dl className="mt-2 grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
                    <Detail label="Transaction ID">
                      <span className="font-mono text-xs break-all">
                        {detailOrder.payment.transactionId || "—"}
                      </span>
                    </Detail>
                    <Detail label="Gateway">
                      {formatStatus(detailOrder.payment.gateway)}
                    </Detail>
                    <Detail label="Transaction status">
                      {formatStatus(detailOrder.payment.status)}
                    </Detail>
                    <Detail label="Amount">
                      {typeof detailOrder.payment.amount === "number"
                        ? formatPrice(detailOrder.payment.amount)
                        : formatPrice(detailOrder.total)}
                    </Detail>
                    <Detail label="Validated at">
                      {detailOrder.payment.validatedAt
                        ? formatDate(detailOrder.payment.validatedAt)
                        : "—"}
                    </Detail>
                  </dl>
                ) : (
                  <p className="mt-2 rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                    No transaction record is available for this order yet.
                  </p>
                )}
              </div>
            </div>
          ) : null}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Close
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
