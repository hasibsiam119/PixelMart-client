"use client"

import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react"
import {
  Check,
  CircleAlert,
  ExternalLink,
  Eye,
  LoaderCircle,
  Search,
  UserCheck,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
import { Textarea } from "@/components/ui/textarea"
import { ApiError, apiFetch } from "@/lib/api"
import { cn } from "@/lib/utils"

type ApplicationStatus = "pending" | "approved" | "rejected"

type SellerApplication = {
  id?: string
  status: ApplicationStatus
  storeName: string
  storeDescription?: string
  phone?: string
  productTypes?: string[]
  portfolioUrl?: string
  rejectionReason?: string
  submittedAt?: string
  reviewedAt?: string
}

type Applicant = {
  id: string
  name: string
  email: string
  image?: string | null
  role?: string
  sellerApplication?: SellerApplication | null
}

type ApplicationsResponse = {
  data: Applicant[]
  total: number
  page: number
  totalPages: number
  limit: number
}

const FILTERS = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
] as const

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
}

const STATUS_CLASSES: Record<ApplicationStatus, string> = {
  pending: "border-amber-200 bg-amber-100 text-amber-800",
  approved: "border-emerald-200 bg-emerald-100 text-emerald-800",
  rejected: "border-red-200 bg-red-100 text-red-800",
}

function formatDate(value?: string | null): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function getInitials(name?: string): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  )
}

function StatusBadge({ status }: { status?: ApplicationStatus }) {
  if (!status) return <Badge variant="secondary">No application</Badge>

  return (
    <Badge
      variant="outline"
      className={cn("font-medium", STATUS_CLASSES[status])}
    >
      {STATUS_LABELS[status] ?? status}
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
    <div>
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm break-words text-foreground">{children}</dd>
    </div>
  )
}

export default function AdminSellersPage() {
  // List state
  const [statusFilter, setStatusFilter] = useState("pending")
  const [searchInput, setSearchInput] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)

  // The fetched list is tagged with the query it belongs to, so "loading"
  // and "error" are derived automatically when filters or page change.
  const queryKey = JSON.stringify([
    statusFilter,
    debouncedSearch,
    page,
    reloadKey,
  ])

  const [result, setResult] = useState<{
    key: string
    data: Applicant[]
    total: number
    totalPages: number
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasCurrentResult = result?.key === queryKey
  const applications = hasCurrentResult ? result.data : []
  const total = hasCurrentResult ? result.total : 0
  const totalPages = hasCurrentResult ? result.totalPages : 0
  const error = errorState?.key === queryKey ? errorState.message : null
  const loading = !hasCurrentResult && error === null

  // Dialog state
  const [viewTarget, setViewTarget] = useState<Applicant | null>(null)
  const [approveTarget, setApproveTarget] = useState<Applicant | null>(null)
  const [rejectTarget, setRejectTarget] = useState<Applicant | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [rejectError, setRejectError] = useState("")
  const [actionLoading, setActionLoading] = useState(false)

  // Debounce the search input by 400ms and go back to page 1.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
      setPage(1)
    }, 400)

    return () => clearTimeout(timer)
  }, [searchInput])

  // Fetch the list whenever filters, search or page change.
  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams()
    params.set("status", statusFilter)
    params.set("search", debouncedSearch)
    params.set("page", String(page))
    params.set("limit", "10")

    apiFetch<ApplicationsResponse>(
      `/admin/seller-applications?${params.toString()}`,
      { signal: controller.signal }
    )
      .then((response) => {
        // Current page no longer exists (e.g. last item on it was reviewed).
        if (response.totalPages > 0 && page > response.totalPages) {
          setPage(response.totalPages)
          return
        }

        setResult({
          key: queryKey,
          data: response.data ?? [],
          total: response.total ?? 0,
          totalPages: response.totalPages ?? 0,
        })
        setErrorState(null)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        const message =
          err instanceof Error ? err.message : "Something went wrong"
        setErrorState({ key: queryKey, message })
        toast.error(message)
      })

    return () => controller.abort()
  }, [queryKey, statusFilter, debouncedSearch, page])

  const refetch = () => setReloadKey((key) => key + 1)

  const handleFilterChange = (value: string) => {
    if (statusFilter === value) return
    setStatusFilter(value)
    setPage(1)
  }

  const openRejectDialog = (applicant: Applicant) => {
    setRejectTarget(applicant)
    setRejectReason("")
    setRejectError("")
  }

  const handleApprove = async () => {
    if (!approveTarget || actionLoading) return

    const target = approveTarget
    setActionLoading(true)

    try {
      await apiFetch(`/admin/seller-applications/${target.id}/approve`, {
        method: "PATCH",
      })
      toast.success(`${target.name} is now a seller`)
      setApproveTarget(null)
      refetch()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong"
      toast.error(message)

      // 409 means someone already reviewed it: refresh the list.
      if (err instanceof ApiError && err.status === 409) {
        setApproveTarget(null)
        refetch()
      }
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!rejectTarget || actionLoading) return

    const reason = rejectReason.trim()

    if (!reason) {
      setRejectError("Rejection reason is required.")
      return
    }
    if (reason.length < 5) {
      setRejectError("Rejection reason must be at least 5 characters.")
      return
    }
    if (reason.length > 300) {
      setRejectError("Rejection reason must be 300 characters or less.")
      return
    }

    setRejectError("")
    const target = rejectTarget
    setActionLoading(true)

    try {
      await apiFetch(`/admin/seller-applications/${target.id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      })
      toast.success(`${target.name}'s application was rejected`)
      setRejectTarget(null)
      setRejectReason("")
      refetch()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong"
      toast.error(message)

      // 409 means someone already reviewed it: refresh the list.
      if (err instanceof ApiError && err.status === 409) {
        setRejectTarget(null)
        setRejectReason("")
        refetch()
      }
    } finally {
      setActionLoading(false)
    }
  }

  const viewedApplication = viewTarget?.sellerApplication ?? null

  return (
    <>
      <PageHeader
        title="Seller Applications"
        description="Review and approve seller applications."
      />

      <div className="rounded-2xl border border-border bg-card shadow-sm">
        {/* Toolbar: status filters + search */}
        <div className="flex flex-col gap-4 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter applications by status"
            className="flex flex-wrap gap-2"
          >
            {FILTERS.map((filter) => {
              const active = statusFilter === filter.value
              return (
                <Button
                  key={filter.label}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  aria-pressed={active}
                  onClick={() => handleFilterChange(filter.value)}
                >
                  {filter.label}
                </Button>
              )
            })}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Label htmlFor="application-search" className="sr-only">
              Search applications
            </Label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="application-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search name, email or store..."
              className="h-10 pr-3 pl-9"
            />
          </div>
        </div>

        {/* Table scrolls horizontally on small screens */}
        <Table className="min-w-[880px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3">Applicant</TableHead>
              <TableHead className="px-4 py-3">Store Name</TableHead>
              <TableHead className="px-4 py-3">Product Types</TableHead>
              <TableHead className="px-4 py-3">Submitted</TableHead>
              <TableHead className="px-4 py-3">Status</TableHead>
              <TableHead className="px-4 py-3 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              // Skeleton rows while loading
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="size-9 rounded-full" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-40" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-5 w-24 rounded-full" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Skeleton className="h-7 w-16 rounded-full" />
                      <Skeleton className="h-7 w-20 rounded-full" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : error ? (
              // API error with retry
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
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
                        Could not load applications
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
            ) : applications.length === 0 ? (
              // Empty state
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <UserCheck className="size-5" aria-hidden="true" />
                    </div>
                    <p className="font-medium text-foreground">
                      No applications found
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Try changing the filter or search term.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              applications.map((applicant) => {
                const app = applicant.sellerApplication
                const status = app?.status
                const isPending = status === "pending"
                const buttonsDisabled = actionLoading || loading

                return (
                  <TableRow key={applicant.id}>
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          {applicant.image ? (
                            <AvatarImage
                              src={applicant.image}
                              alt={applicant.name}
                            />
                          ) : null}
                          <AvatarFallback>
                            {getInitials(applicant.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="max-w-48 truncate font-medium text-foreground">
                            {applicant.name}
                          </p>
                          <p className="max-w-52 truncate text-xs text-muted-foreground">
                            {applicant.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <span
                        className="block max-w-48 truncate font-medium"
                        title={app?.storeName || undefined}
                      >
                        {app?.storeName || "—"}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3 whitespace-normal">
                      {app?.productTypes && app.productTypes.length > 0 ? (
                        <div className="flex max-w-56 flex-wrap gap-1">
                          {app.productTypes.map((type) => (
                            <Badge
                              key={type}
                              variant="secondary"
                              className="font-normal"
                            >
                              {type}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        "—"
                      )}
                    </TableCell>

                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {formatDate(app?.submittedAt)}
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <StatusBadge status={status} />
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => setViewTarget(applicant)}
                          disabled={buttonsDisabled}
                          aria-label={`View application from ${applicant.name}`}
                        >
                          <Eye aria-hidden="true" />
                          View
                        </Button>

                        {isPending ? (
                          <>
                            <Button
                              type="button"
                              size="xs"
                              onClick={() => setApproveTarget(applicant)}
                              disabled={buttonsDisabled}
                              aria-label={`Approve ${applicant.name}`}
                            >
                              <Check aria-hidden="true" />
                              Approve
                            </Button>
                            <Button
                              type="button"
                              variant="destructive"
                              size="xs"
                              onClick={() => openRejectDialog(applicant)}
                              disabled={buttonsDisabled}
                              aria-label={`Reject ${applicant.name}`}
                            >
                              <X aria-hidden="true" />
                              Reject
                            </Button>
                          </>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border p-4 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            Page {Math.max(1, page)} of {Math.max(1, totalPages)}
            {total > 0 ? (
              <span className="hidden sm:inline">
                {" "}
                · {total} {total === 1 ? "application" : "applications"}
              </span>
            ) : null}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={loading || Boolean(error) || page <= 1}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPage((current) => current + 1)}
              disabled={
                loading ||
                Boolean(error) ||
                totalPages === 0 ||
                page >= totalPages
              }
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* View dialog */}
      <Dialog
        open={viewTarget !== null}
        onOpenChange={(open) => {
          if (!open) setViewTarget(null)
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Application details</DialogTitle>
            <DialogDescription>
              Submitted by {viewTarget?.name ?? "applicant"}
            </DialogDescription>
          </DialogHeader>

          {viewTarget ? (
            <div className="space-y-5">
              {/* Applicant summary */}
              <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
                <Avatar className="size-10">
                  {viewTarget.image ? (
                    <AvatarImage
                      src={viewTarget.image}
                      alt={viewTarget.name}
                    />
                  ) : null}
                  <AvatarFallback>
                    {getInitials(viewTarget.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-foreground">
                    {viewTarget.name}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {viewTarget.email}
                  </p>
                </div>
                <StatusBadge status={viewedApplication?.status} />
              </div>

              <dl className="grid gap-4 sm:grid-cols-2">
                <DetailItem label="Store name">
                  {viewedApplication?.storeName || "—"}
                </DetailItem>
                <DetailItem label="Phone">
                  {viewedApplication?.phone || "—"}
                </DetailItem>
                <DetailItem label="Submitted">
                  {formatDate(viewedApplication?.submittedAt)}
                </DetailItem>
                <DetailItem label="Reviewed">
                  {formatDate(viewedApplication?.reviewedAt)}
                </DetailItem>
              </dl>

              <div>
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Store description
                </h3>
                <p className="mt-1 text-sm break-words whitespace-pre-wrap text-foreground">
                  {viewedApplication?.storeDescription || "—"}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Product types
                </h3>
                {viewedApplication?.productTypes &&
                viewedApplication.productTypes.length > 0 ? (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {viewedApplication.productTypes.map((type) => (
                      <Badge key={type} variant="secondary">
                        {type}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-foreground">—</p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Portfolio
                </h3>
                {viewedApplication?.portfolioUrl ? (
                  <a
                    href={viewedApplication.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-sm font-medium break-all text-primary hover:underline"
                  >
                    {viewedApplication.portfolioUrl}
                    <ExternalLink
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-foreground">—</p>
                )}
              </div>

              {viewedApplication?.rejectionReason ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3">
                  <h3 className="text-xs font-medium tracking-wide text-red-700 uppercase">
                    Rejection reason
                  </h3>
                  <p className="mt-1 text-sm break-words whitespace-pre-wrap text-red-800">
                    {viewedApplication.rejectionReason}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Close
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve confirmation dialog */}
      <Dialog
        open={approveTarget !== null}
        onOpenChange={(open) => {
          if (!open && !actionLoading) setApproveTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Approve application</DialogTitle>
            <DialogDescription>
              Approve {approveTarget?.name} as a seller? Their account will get
              seller access right away.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setApproveTarget(null)}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => void handleApprove()}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <Check aria-hidden="true" />
              )}
              {actionLoading ? "Approving..." : "Approve"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject dialog with reason */}
      <Dialog
        open={rejectTarget !== null}
        onOpenChange={(open) => {
          if (!open && !actionLoading) {
            setRejectTarget(null)
            setRejectReason("")
            setRejectError("")
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleReject} noValidate className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Reject application</DialogTitle>
              <DialogDescription>
                Tell {rejectTarget?.name} why their application was rejected.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="rejection-reason">Rejection reason</Label>
                <span
                  id="rejection-reason-count"
                  className={cn(
                    "text-xs tabular-nums",
                    rejectReason.length > 300
                      ? "text-destructive"
                      : "text-muted-foreground"
                  )}
                >
                  {rejectReason.length}/300
                </span>
              </div>
              <Textarea
                id="rejection-reason"
                name="reason"
                placeholder="Explain what needs to be fixed..."
                value={rejectReason}
                onChange={(event) => {
                  setRejectReason(event.target.value)
                  if (rejectError) setRejectError("")
                }}
                aria-invalid={Boolean(rejectError)}
                aria-describedby={
                  rejectError
                    ? "rejection-reason-help rejection-reason-count rejection-reason-error"
                    : "rejection-reason-help rejection-reason-count"
                }
                aria-required="true"
                disabled={actionLoading}
                className="min-h-28 px-3 py-2"
              />
              <p
                id="rejection-reason-help"
                className="text-xs text-muted-foreground"
              >
                Required. Between 5 and 300 characters.
              </p>
              {rejectError ? (
                <p
                  id="rejection-reason-error"
                  className="text-sm text-destructive"
                >
                  {rejectError}
                </p>
              ) : null}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setRejectTarget(null)
                  setRejectReason("")
                  setRejectError("")
                }}
                disabled={actionLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                ) : (
                  <X aria-hidden="true" />
                )}
                {actionLoading ? "Rejecting..." : "Reject application"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
