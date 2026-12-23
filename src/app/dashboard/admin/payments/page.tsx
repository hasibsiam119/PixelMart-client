"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  CircleAlert,
  CreditCard,
  Eye,
  LoaderCircle,
  RefreshCw,
  Search,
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import type { PageResult } from "@/types/product"

const PAGE_SIZE = 10

const STATUS_FILTERS = [
  { label: "All", value: "" },
  { label: "Succeeded", value: "succeeded" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
  { label: "Cancelled", value: "cancelled" },
]

type AdminPayment = {
  id: string
  orderId: string | null
  buyerName?: string
  buyerEmail?: string
  gateway?: string
  transactionId?: string | null
  amount?: number
  currency?: string
  status?: string
  validatedAt?: string | null
  createdAt?: string | null
}

function formatStatus(value?: string | null) {
  if (!value) return "—"
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function statusBadgeClass(status?: string) {
  if (status === "succeeded") {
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

function PaymentStatusBadge({ status }: { status?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", statusBadgeClass(status))}
    >
      {formatStatus(status)}
    </Badge>
  )
}

function DetailItem({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm break-words text-foreground">{children}</dd>
    </div>
  )
}

export default function AdminPaymentsPage() {
  const [searchInput, setSearchInput] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)

  const queryKey = JSON.stringify([
    debouncedSearch,
    statusFilter,
    page,
    reloadKey,
  ])

  const [resultState, setResultState] = useState<{
    key: string
    payments: AdminPayment[]
    total: number
    totalPages: number
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasResult = resultState?.key === queryKey
  const payments = hasResult ? resultState.payments : []
  const total = hasResult ? resultState.total : 0
  const totalPages = hasResult ? resultState.totalPages : 0
  const error = errorState?.key === queryKey ? errorState.message : null
  const loading = !hasResult && error === null

  // Debounce the search input and reset pagination when it changes.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
      setPage(1)
    }, 400)

    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams()

    if (debouncedSearch) params.set("search", debouncedSearch)
    if (statusFilter) params.set("status", statusFilter)
    params.set("page", String(page))
    params.set("limit", String(PAGE_SIZE))

    apiFetch<PageResult<AdminPayment>>(
      `/admin/payments?${params.toString()}`,
      { signal: controller.signal }
    )
      .then((response) => {
        if (response.totalPages > 0 && page > response.totalPages) {
          setPage(response.totalPages)
          return
        }

        setResultState({
          key: queryKey,
          payments: response.data ?? [],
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
  }, [debouncedSearch, page, queryKey, statusFilter])

  // Payment details dialog
  const [detailTarget, setDetailTarget] = useState<AdminPayment | null>(null)
  const [detailPayment, setDetailPayment] = useState<AdminPayment | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)
  const detailRequestRef = useRef(0)

  const openDetails = async (payment: AdminPayment) => {
    const requestId = detailRequestRef.current + 1
    detailRequestRef.current = requestId
    setDetailTarget(payment)
    setDetailPayment(null)
    setDetailError(null)
    setDetailLoading(true)

    try {
      const response = await apiFetch<{ data: AdminPayment }>(
        `/admin/payments/${encodeURIComponent(payment.id)}`
      )
      if (detailRequestRef.current !== requestId) return
      setDetailPayment(response.data)
    } catch (err: unknown) {
      if (detailRequestRef.current !== requestId) return
      const message =
        err instanceof Error ? err.message : "Could not load payment details."
      setDetailError(message)
      toast.error(message)
    } finally {
      if (detailRequestRef.current === requestId) setDetailLoading(false)
    }
  }

  const closeDetails = () => {
    detailRequestRef.current += 1
    setDetailTarget(null)
    setDetailPayment(null)
    setDetailError(null)
    setDetailLoading(false)
  }

  const refetch = () => setReloadKey((key) => key + 1)

  return (
    <>
      <PageHeader
        title="Payments"
        description="View verified payments and payout records."
        action={
          <Button
            type="button"
            variant="outline"
            onClick={refetch}
            disabled={loading}
          >
            <RefreshCw aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-4 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter payments by status"
            className="flex flex-wrap gap-2"
          >
            {STATUS_FILTERS.map((filter) => {
              const active = statusFilter === filter.value
              return (
                <Button
                  key={filter.label}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  aria-pressed={active}
                  onClick={() => {
                    setStatusFilter(filter.value)
                    setPage(1)
                  }}
                >
                  {filter.label}
                </Button>
              )
            })}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Label htmlFor="admin-payment-search" className="sr-only">
              Search payments
            </Label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-payment-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search transaction ID..."
              className="h-10 pr-3 pl-9"
            />
          </div>
        </div>

        <Table className="min-w-[1080px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3">Transaction ID</TableHead>
              <TableHead className="px-4 py-3">Order ID</TableHead>
              <TableHead className="px-4 py-3">Buyer</TableHead>
              <TableHead className="px-4 py-3">Payment Gateway</TableHead>
              <TableHead className="px-4 py-3">Amount</TableHead>
              <TableHead className="px-4 py-3">Payment Status</TableHead>
              <TableHead className="px-4 py-3">Validation Date</TableHead>
              <TableHead className="px-4 py-3 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-36" />
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-20" />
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
                  colSpan={8}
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
                        Could not load payments
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {error}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={refetch}
                    >
                      Retry
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : payments.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={8}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <CreditCard className="size-5" aria-hidden="true" />
                    </div>
                    <p className="font-medium text-foreground">
                      No payments found
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Try changing the search or status filter.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="px-4 py-3">
                    <span
                      className="block max-w-40 truncate font-mono text-xs font-medium text-foreground"
                      title={payment.transactionId || undefined}
                    >
                      {payment.transactionId || "—"}
                    </span>
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <span
                      className="block max-w-32 truncate font-mono text-xs text-muted-foreground"
                      title={payment.orderId || undefined}
                    >
                      {payment.orderId ? `#${payment.orderId}` : "—"}
                    </span>
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <p
                      className="max-w-40 truncate text-sm font-medium text-foreground"
                      title={payment.buyerName || undefined}
                    >
                      {payment.buyerName || "—"}
                    </p>
                    <p
                      className="max-w-44 truncate text-xs text-muted-foreground"
                      title={payment.buyerEmail || undefined}
                    >
                      {payment.buyerEmail || "—"}
                    </p>
                  </TableCell>

                  <TableCell className="px-4 py-3 text-muted-foreground">
                    {formatStatus(payment.gateway)}
                  </TableCell>

                  <TableCell className="px-4 py-3 font-semibold text-foreground">
                    {typeof payment.amount === "number"
                      ? formatPrice(payment.amount)
                      : "—"}
                  </TableCell>

                  <TableCell className="px-4 py-3 whitespace-normal">
                    <PaymentStatusBadge status={payment.status} />
                  </TableCell>

                  <TableCell className="px-4 py-3 text-muted-foreground">
                    {payment.validatedAt
                      ? formatDate(payment.validatedAt)
                      : "—"}
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => void openDetails(payment)}
                        disabled={
                          detailLoading && detailTarget?.id === payment.id
                        }
                        aria-label={`View details for payment ${payment.transactionId || payment.id}`}
                      >
                        {detailLoading && detailTarget?.id === payment.id ? (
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

      {/* Payment details dialog */}
      <Dialog
        open={detailTarget !== null}
        onOpenChange={(open) => {
          if (!open) closeDetails()
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Payment details</DialogTitle>
            <DialogDescription>
              {detailTarget?.transactionId
                ? `Transaction ${detailTarget.transactionId}`
                : "Payment record"}
            </DialogDescription>
          </DialogHeader>

          {detailLoading ? (
            <div className="space-y-4" aria-busy="true">
              <div className="flex gap-2">
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ) : detailError ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-6 text-center"
            >
              <CircleAlert className="size-5 text-destructive" aria-hidden="true" />
              <div>
                <p className="font-medium text-foreground">
                  Could not load payment details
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
          ) : (() => {
            const payment = detailPayment ?? detailTarget
            if (!payment) return null

            return (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <PaymentStatusBadge status={payment.status} />
                  <Badge variant="secondary">
                    {formatStatus(payment.gateway)} gateway
                  </Badge>
                </div>

                <dl className="grid gap-4 sm:grid-cols-2">
                  <DetailItem label="Transaction ID">
                    <span className="font-mono text-xs break-all">
                      {payment.transactionId || "—"}
                    </span>
                  </DetailItem>
                  <DetailItem label="Order ID">
                    <span className="font-mono text-xs break-all">
                      {payment.orderId || "—"}
                    </span>
                  </DetailItem>
                  <DetailItem label="Buyer">
                    <span className="block">{payment.buyerName || "—"}</span>
                    <span className="text-muted-foreground">
                      {payment.buyerEmail || "—"}
                    </span>
                  </DetailItem>
                  <DetailItem label="Payment gateway">
                    {formatStatus(payment.gateway)}
                  </DetailItem>
                  <DetailItem label="Amount">
                    <span className="font-semibold">
                      {typeof payment.amount === "number"
                        ? formatPrice(payment.amount)
                        : "—"}
                    </span>
                  </DetailItem>
                  <DetailItem label="Payment status">
                    {formatStatus(payment.status)}
                  </DetailItem>
                  <DetailItem label="Validation date">
                    {payment.validatedAt
                      ? formatDate(payment.validatedAt)
                      : "—"}
                  </DetailItem>
                  <DetailItem label="Recorded date">
                    {payment.createdAt ? formatDate(payment.createdAt) : "—"}
                  </DetailItem>
                </dl>

                <p className="rounded-xl border border-border bg-muted/30 p-3 text-xs leading-relaxed text-muted-foreground">
                  Only safe payment reference and gateway validation details
                  are shown. Internal gateway credentials and session secrets
                  are never displayed.
                </p>
              </div>
            )
          })()}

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
