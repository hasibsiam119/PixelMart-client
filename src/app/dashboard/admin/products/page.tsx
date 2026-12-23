"use client"

import { useEffect, useState, type FormEvent } from "react"
import Image from "next/image"
import {
  Archive,
  Check,
  CircleAlert,
  Eye,
  LoaderCircle,
  Package,
  Search,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { Pagination } from "@/components/dashboard/Pagination"
import { ProductDetails } from "@/components/dashboard/ProductDetails"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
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
import { formatDate, formatPrice } from "@/lib/format"
import { useDebounce } from "@/lib/useDebounce"
import { cn } from "@/lib/utils"
import type { PageResult, Product } from "@/types/product"

const FILTERS = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "Archived", value: "archived" },
] as const

export default function AdminProductsPage() {
  // Filters and pagination
  const [statusFilter, setStatusFilter] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const debouncedSearch = useDebounce(searchInput, 400)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)

  const queryKey = JSON.stringify([
    statusFilter,
    debouncedSearch,
    page,
    reloadKey,
  ])

  const [result, setResult] = useState<{
    key: string
    data: Product[]
    total: number
    totalPages: number
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasCurrentResult = result?.key === queryKey
  const products = hasCurrentResult ? result.data : []
  const total = hasCurrentResult ? result.total : 0
  const totalPages = hasCurrentResult ? result.totalPages : 0
  const error = errorState?.key === queryKey ? errorState.message : null
  const loading = !hasCurrentResult && error === null

  // Dialog targets and shared action state
  const [viewTarget, setViewTarget] = useState<Product | null>(null)
  const [approveTarget, setApproveTarget] = useState<Product | null>(null)
  const [archiveTarget, setArchiveTarget] = useState<Product | null>(null)
  const [rejectTarget, setRejectTarget] = useState<Product | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [rejectError, setRejectError] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams()
    params.set("status", statusFilter)
    params.set("search", debouncedSearch)
    params.set("page", String(page))
    params.set("limit", "10")

    apiFetch<PageResult<Product>>(
      `/admin/products?${params.toString()}`,
      { signal: controller.signal }
    )
      .then((response) => {
        // Current page no longer exists: go to the last available page.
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

  const handleSearchChange = (value: string) => {
    setSearchInput(value)
    setPage(1)
  }

  // ----- Approve -----

  const handleApprove = async () => {
    if (!approveTarget || actionLoading) return
    const target = approveTarget
    setActionLoading(true)

    try {
      const response = await apiFetch<{ message?: string }>(
        `/admin/products/${target.id}/approve`,
        { method: "PATCH" }
      )
      toast.success(response?.message || "Product approved")
      setApproveTarget(null)
      refetch()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong"
      toast.error(message)
      if (err instanceof ApiError && err.status === 409) {
        setApproveTarget(null)
        refetch()
      }
    } finally {
      setActionLoading(false)
    }
  }

  // ----- Archive -----

  const handleArchive = async () => {
    if (!archiveTarget || actionLoading) return
    const target = archiveTarget
    setActionLoading(true)

    try {
      const response = await apiFetch<{ message?: string }>(
        `/admin/products/${target.id}/archive`,
        { method: "PATCH" }
      )
      toast.success(response?.message || "Product archived")
      setArchiveTarget(null)
      refetch()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong"
      toast.error(message)
      if (err instanceof ApiError && err.status === 409) {
        setArchiveTarget(null)
        refetch()
      }
    } finally {
      setActionLoading(false)
    }
  }

  // ----- Reject -----

  const openRejectDialog = (product: Product) => {
    setRejectTarget(product)
    setRejectReason("")
    setRejectError("")
  }

  const closeRejectDialog = () => {
    if (actionLoading) return
    setRejectTarget(null)
    setRejectReason("")
    setRejectError("")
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
      const response = await apiFetch<{ message?: string }>(
        `/admin/products/${target.id}/reject`,
        {
          method: "PATCH",
          body: JSON.stringify({ reason }),
        }
      )
      toast.success(response?.message || "Product rejected")
      setRejectTarget(null)
      setRejectReason("")
      refetch()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong"
      toast.error(message)
      if (err instanceof ApiError && err.status === 409) {
        setRejectTarget(null)
        setRejectReason("")
        refetch()
      }
    } finally {
      setActionLoading(false)
    }
  }

  // ----- Delete -----

  const openDeleteDialog = (product: Product) => {
    setDeleteTarget(product)
    setDeleteError(null)
  }

  const handleDelete = async () => {
    if (!deleteTarget || actionLoading) return
    const target = deleteTarget
    setActionLoading(true)
    setDeleteError(null)

    try {
      const response = await apiFetch<{ message?: string }>(
        `/admin/products/${target.id}`,
        { method: "DELETE" }
      )
      toast.success(response?.message || "Product deleted")
      setDeleteTarget(null)
      refetch()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong"
      toast.error(message)
      setDeleteError(message)
      // 409 means the product has sales: refresh so the row is up to date.
      if (err instanceof ApiError && err.status === 409) refetch()
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Product Management"
        description="Review and manage every product listed on the marketplace."
      />

      <div className="rounded-2xl border border-border bg-card shadow-sm">
        {/* Filters and search */}
        <div className="flex flex-col gap-4 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter products by status"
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
            <Label htmlFor="admin-product-search" className="sr-only">
              Search products
            </Label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-product-search"
              type="search"
              value={searchInput}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search product or seller..."
              className="h-10 pr-3 pl-9"
            />
          </div>
        </div>

        <Table className="min-w-[1120px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3">Product</TableHead>
              <TableHead className="px-4 py-3">Seller</TableHead>
              <TableHead className="px-4 py-3">Category</TableHead>
              <TableHead className="px-4 py-3">Price</TableHead>
              <TableHead className="px-4 py-3">Status</TableHead>
              <TableHead className="px-4 py-3">Submitted</TableHead>
              <TableHead className="px-4 py-3 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-14 rounded-md" />
                      <Skeleton className="h-4 w-36" />
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Skeleton className="h-7 w-14 rounded-full" />
                      <Skeleton className="h-7 w-16 rounded-full" />
                      <Skeleton className="h-7 w-16 rounded-full" />
                      <Skeleton className="h-7 w-16 rounded-full" />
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
                        Could not load products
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
            ) : products.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={7}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Package className="size-5" aria-hidden="true" />
                    </div>
                    <p className="font-medium text-foreground">
                      No products found
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Try changing the filter or search term.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => {
                const hasDiscount =
                  product.discountPrice !== null &&
                  product.discountPrice !== undefined &&
                  product.discountPrice < product.price
                const isPending = product.status === "pending"
                const canReject =
                  product.status === "pending" ||
                  product.status === "approved"
                const canArchive = product.status !== "archived"
                const buttonsDisabled = actionLoading || loading

                return (
                  <TableRow key={product.id}>
                    {/* Product */}
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                          {product.thumbnail ? (
                            <Image
                              src={product.thumbnail}
                              alt={product.name}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p
                            className="max-w-52 truncate font-medium text-foreground"
                            title={product.name}
                          >
                            {product.name}
                          </p>
                          <p className="max-w-52 truncate text-xs text-muted-foreground">
                            {product.fileType
                              ? product.fileType.toUpperCase()
                              : "Digital file"}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    {/* Seller */}
                    <TableCell className="px-4 py-3">
                      <span
                        className="block max-w-36 truncate text-foreground"
                        title={product.sellerName}
                      >
                        {product.sellerName || "—"}
                      </span>
                    </TableCell>

                    {/* Category */}
                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {product.categoryName || "—"}
                    </TableCell>

                    {/* Price */}
                    <TableCell className="px-4 py-3">
                      {hasDiscount && product.discountPrice !== null ? (
                        <div className="flex flex-col">
                          <span className="font-semibold text-foreground">
                            {formatPrice(product.discountPrice)}
                          </span>
                          <span className="text-xs text-muted-foreground line-through">
                            {formatPrice(product.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="font-medium text-foreground">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell className="px-4 py-3 whitespace-normal">
                      <StatusBadge status={product.status} />
                      {product.status === "rejected" &&
                      product.rejectionReason ? (
                        <p
                          className="mt-1 max-w-44 truncate text-xs text-red-600"
                          title={product.rejectionReason}
                        >
                          Reason: {product.rejectionReason}
                        </p>
                      ) : null}
                    </TableCell>

                    {/* Submitted */}
                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {formatDate(product.createdAt)}
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => setViewTarget(product)}
                          disabled={buttonsDisabled}
                          aria-label={`View ${product.name}`}
                        >
                          <Eye aria-hidden="true" />
                          View
                        </Button>

                        {isPending ? (
                          <Button
                            type="button"
                            size="xs"
                            onClick={() => setApproveTarget(product)}
                            disabled={buttonsDisabled}
                            aria-label={`Approve ${product.name}`}
                          >
                            <Check aria-hidden="true" />
                            Approve
                          </Button>
                        ) : null}

                        {canReject ? (
                          <Button
                            type="button"
                            variant="destructive"
                            size="xs"
                            onClick={() => openRejectDialog(product)}
                            disabled={buttonsDisabled}
                            aria-label={`Reject ${product.name}`}
                          >
                            <X aria-hidden="true" />
                            Reject
                          </Button>
                        ) : null}

                        {canArchive ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            onClick={() => setArchiveTarget(product)}
                            disabled={buttonsDisabled}
                            aria-label={`Archive ${product.name}`}
                          >
                            <Archive aria-hidden="true" />
                            Archive
                          </Button>
                        ) : null}

                        <Button
                          type="button"
                          variant="destructive"
                          size="xs"
                          onClick={() => openDeleteDialog(product)}
                          disabled={buttonsDisabled}
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 aria-hidden="true" />
                          Delete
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

      {/* View dialog */}
      <Dialog
        open={viewTarget !== null}
        onOpenChange={(open) => {
          if (!open) setViewTarget(null)
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Product details</DialogTitle>
            <DialogDescription>{viewTarget?.name}</DialogDescription>
          </DialogHeader>

          {viewTarget ? (
            <ProductDetails product={viewTarget} showSeller />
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
            <DialogTitle>Approve product</DialogTitle>
            <DialogDescription>
              Approve &quot;{approveTarget?.name}&quot;? It will go live on the
              marketplace.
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

      {/* Archive confirmation dialog */}
      <Dialog
        open={archiveTarget !== null}
        onOpenChange={(open) => {
          if (!open && !actionLoading) setArchiveTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Archive product</DialogTitle>
            <DialogDescription>
              Archive &quot;{archiveTarget?.name}&quot;? It will be hidden from
              the marketplace.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setArchiveTarget(null)}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => void handleArchive()}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <Archive aria-hidden="true" />
              )}
              {actionLoading ? "Archiving..." : "Archive"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject dialog with required reason */}
      <Dialog
        open={rejectTarget !== null}
        onOpenChange={(open) => {
          if (!open) closeRejectDialog()
        }}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleReject} noValidate className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Reject product</DialogTitle>
              <DialogDescription>
                Tell the seller why &quot;{rejectTarget?.name}&quot; was
                rejected.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="admin-reject-reason">Rejection reason</Label>
                <span
                  id="admin-reject-reason-count"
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
                id="admin-reject-reason"
                value={rejectReason}
                onChange={(event) => {
                  setRejectReason(event.target.value)
                  if (rejectError) setRejectError("")
                }}
                placeholder="Explain what needs to be fixed..."
                aria-invalid={Boolean(rejectError)}
                aria-describedby={
                  rejectError
                    ? "admin-reject-reason-help admin-reject-reason-count admin-reject-reason-error"
                    : "admin-reject-reason-help admin-reject-reason-count"
                }
                aria-required="true"
                disabled={actionLoading}
                className="min-h-28 px-3 py-2"
              />
              <p
                id="admin-reject-reason-help"
                className="text-xs text-muted-foreground"
              >
                Required. Between 5 and 300 characters.
              </p>
              {rejectError ? (
                <p
                  id="admin-reject-reason-error"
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
                onClick={closeRejectDialog}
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
                {actionLoading ? "Rejecting..." : "Reject product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !actionLoading) {
            setDeleteTarget(null)
            setDeleteError(null)
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete product</DialogTitle>
            <DialogDescription>
              Delete &quot;{deleteTarget?.name}&quot;? This cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {deleteError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span className="break-words">{deleteError}</span>
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeleteTarget(null)
                setDeleteError(null)
              }}
              disabled={actionLoading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleDelete()}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 aria-hidden="true" />
              )}
              {actionLoading ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
