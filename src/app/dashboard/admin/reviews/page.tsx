"use client"

import { useEffect, useState, type ReactNode } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  BadgeCheck,
  CircleAlert,
  Eye,
  ImageIcon,
  LoaderCircle,
  RefreshCw,
  Search,
  Star,
  Trash2,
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
import { Textarea } from "@/components/ui/textarea"
import { ApiError, apiFetch } from "@/lib/api"
import { formatDate } from "@/lib/format"
import type { PageResult } from "@/types/product"

const PAGE_SIZE = 10

const RATING_FILTERS = [
  { label: "All ratings", value: "" },
  { label: "5 stars", value: "5" },
  { label: "4 stars", value: "4" },
  { label: "3 stars", value: "3" },
  { label: "2 stars", value: "2" },
  { label: "1 star", value: "1" },
]

type AdminReview = {
  id: string
  productId: string
  productName?: string | null
  productThumbnail?: string | null
  reviewerName?: string | null
  rating: number
  comment: string
  verifiedPurchase: boolean
  createdAt: string
  updatedAt?: string
}

function Stars({ value }: { value: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={
            star <= value
              ? "size-3.5 fill-amber-400 text-amber-400"
              : "size-3.5 text-muted-foreground/35"
          }
          aria-hidden="true"
        />
      ))}
    </span>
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

export default function AdminReviewsPage() {
  const [searchInput, setSearchInput] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [ratingFilter, setRatingFilter] = useState("")
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)

  const queryKey = JSON.stringify([
    debouncedSearch,
    ratingFilter,
    page,
    reloadKey,
  ])

  const [resultState, setResultState] = useState<{
    key: string
    reviews: AdminReview[]
    total: number
    totalPages: number
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasResult = resultState?.key === queryKey
  const reviews = hasResult ? resultState.reviews : []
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
    if (ratingFilter) params.set("rating", ratingFilter)
    params.set("page", String(page))
    params.set("limit", String(PAGE_SIZE))

    apiFetch<PageResult<AdminReview>>(
      `/admin/reviews?${params.toString()}`,
      { signal: controller.signal }
    )
      .then((response) => {
        if (response.totalPages > 0 && page > response.totalPages) {
          setPage(response.totalPages)
          return
        }

        setResultState({
          key: queryKey,
          reviews: response.data ?? [],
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
  }, [debouncedSearch, page, queryKey, ratingFilter])

  const refetch = () => setReloadKey((key) => key + 1)

  // View review dialog
  const [viewTarget, setViewTarget] = useState<AdminReview | null>(null)

  // Remove review dialog
  const [deleteTarget, setDeleteTarget] = useState<AdminReview | null>(null)
  const [reason, setReason] = useState("")
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const openDeleteDialog = (review: AdminReview) => {
    setDeleteTarget(review)
    setReason("")
    setDeleteError(null)
  }

  const closeDeleteDialog = () => {
    if (deleting) return
    setDeleteTarget(null)
    setReason("")
    setDeleteError(null)
  }

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return
    const trimmedReason = reason.trim()

    if (!trimmedReason) {
      setDeleteError("Please provide a moderation reason before removing this review.")
      return
    }

    setDeleting(true)
    setDeleteError(null)

    try {
      const result = await apiFetch<{ message?: string }>(
        `/admin/reviews/${encodeURIComponent(deleteTarget.id)}`,
        {
          method: "DELETE",
          body: JSON.stringify({ reason: trimmedReason }),
        }
      )
      toast.success(result?.message || "Review removed")
      setDeleteTarget(null)
      setReason("")
      refetch()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not remove the review."
      toast.error(message)

      if (err instanceof ApiError && err.status === 404) {
        setDeleteTarget(null)
        setReason("")
        refetch()
      } else {
        setDeleteError(message)
      }
    } finally {
      setDeleting(false)
    }
  }

  const hasFilters = Boolean(debouncedSearch || ratingFilter)

  const clearFilters = () => {
    setSearchInput("")
    setDebouncedSearch("")
    setRatingFilter("")
    setPage(1)
  }

  return (
    <>
      <PageHeader
        title="Reviews"
        description="Moderate buyer reviews across the marketplace."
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
            aria-label="Filter reviews by rating"
            className="flex flex-wrap gap-2"
          >
            {RATING_FILTERS.map((filter) => {
              const active = ratingFilter === filter.value
              return (
                <Button
                  key={filter.label}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  aria-pressed={active}
                  onClick={() => {
                    setRatingFilter(filter.value)
                    setPage(1)
                  }}
                >
                  {filter.label}
                </Button>
              )
            })}
          </div>

          <div className="flex w-full items-center gap-2 lg:w-auto lg:max-w-sm">
            <div className="relative min-w-0 flex-1">
              <Label htmlFor="admin-review-search" className="sr-only">
                Search reviews
              </Label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="admin-review-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search reviewer, product or comment..."
                className="h-10 pr-3 pl-9"
              />
            </div>
            {hasFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearFilters}
              >
                Clear
              </Button>
            ) : null}
          </div>
        </div>

        <Table className="min-w-[1080px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3">Reviewer Name</TableHead>
              <TableHead className="px-4 py-3">Product Name</TableHead>
              <TableHead className="px-4 py-3">Rating</TableHead>
              <TableHead className="px-4 py-3">Comment</TableHead>
              <TableHead className="px-4 py-3">Review Date</TableHead>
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
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-14 rounded-md" />
                      <Skeleton className="h-4 w-36" />
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-48" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Skeleton className="h-7 w-14 rounded-full" />
                      <Skeleton className="h-7 w-16 rounded-full" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : error ? (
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
                        Could not load reviews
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
            ) : reviews.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Star className="size-5" aria-hidden="true" />
                    </div>
                    <p className="font-medium text-foreground">
                      No reviews found
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {hasFilters
                        ? "Try changing the search or rating filter."
                        : "Buyer reviews will appear here once submitted."}
                    </p>
                    {hasFilters ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={clearFilters}
                      >
                        Clear filters
                      </Button>
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              reviews.map((review) => (
                <TableRow key={review.id}>
                  <TableCell className="px-4 py-3">
                    <span
                      className="block max-w-40 truncate text-sm font-medium text-foreground"
                      title={review.reviewerName || undefined}
                    >
                      {review.reviewerName || "—"}
                    </span>
                  </TableCell>

                  <TableCell className="px-4 py-3 whitespace-normal">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                        {review.productThumbnail ? (
                          <Image
                            src={review.productThumbnail}
                            alt={review.productName || "Product"}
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
                      {review.productId ? (
                        <Link
                          href={`/products/${encodeURIComponent(review.productId)}`}
                          className="line-clamp-2 max-w-48 text-sm font-medium text-foreground hover:text-primary"
                          title={review.productName || "Product"}
                        >
                          {review.productName || "Product"}
                        </Link>
                      ) : (
                        <span className="line-clamp-2 max-w-48 text-sm font-medium text-foreground">
                          {review.productName || "Product"}
                        </span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Stars value={review.rating} />
                      <span className="text-xs font-medium text-muted-foreground">
                        {review.rating}/5
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="px-4 py-3 whitespace-normal">
                    <p
                      className="line-clamp-2 max-w-md text-sm leading-relaxed text-foreground/85"
                      title={review.comment}
                    >
                      {review.comment}
                    </p>
                  </TableCell>

                  <TableCell className="px-4 py-3 text-muted-foreground">
                    {formatDate(review.createdAt)}
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => setViewTarget(review)}
                        aria-label={`View review from ${review.reviewerName || "reviewer"}`}
                      >
                        <Eye aria-hidden="true" />
                        View
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="xs"
                        onClick={() => openDeleteDialog(review)}
                        aria-label={`Remove review from ${review.reviewerName || "reviewer"}`}
                      >
                        <Trash2 aria-hidden="true" />
                        Remove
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

      {/* View review dialog */}
      <Dialog
        open={viewTarget !== null}
        onOpenChange={(open) => {
          if (!open) setViewTarget(null)
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Review details</DialogTitle>
            <DialogDescription>
              {viewTarget?.productName || "Product review"}
            </DialogDescription>
          </DialogHeader>

          {viewTarget ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 p-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">
                    {viewTarget.reviewerName || "—"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDate(viewTarget.createdAt)}
                  </p>
                </div>
                <div className="shrink-0">
                  <Stars value={viewTarget.rating} />
                </div>
              </div>

              <dl className="grid gap-4 sm:grid-cols-2">
                <DetailItem label="Product">
                  <span className="block">
                    {viewTarget.productName || "Product"}
                  </span>
                </DetailItem>
                <DetailItem label="Verified purchase">
                  {viewTarget.verifiedPurchase ? (
                    <Badge variant="secondary">
                      <BadgeCheck aria-hidden="true" />
                      Verified purchase
                    </Badge>
                  ) : (
                    "No"
                  )}
                </DetailItem>
                <DetailItem label="Review ID">
                  <span className="font-mono text-xs break-all">
                    {viewTarget.id}
                  </span>
                </DetailItem>
                <DetailItem label="Last updated">
                  {viewTarget.updatedAt
                    ? formatDate(viewTarget.updatedAt)
                    : "—"}
                </DetailItem>
              </dl>

              <DetailItem label="Comment">
                <p className="rounded-xl border border-border bg-muted/30 p-3 leading-relaxed whitespace-pre-wrap">
                  {viewTarget.comment}
                </p>
              </DetailItem>
            </div>
          ) : null}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Close
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove review confirmation dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) closeDeleteDialog()
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove review</DialogTitle>
            <DialogDescription>
              This permanently removes the review by{" "}
              {deleteTarget?.reviewerName || "this buyer"} for{" "}
              {deleteTarget?.productName || "this product"}. Provide a
              moderation reason before deleting.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="admin-review-reason">Moderation reason</Label>
            <Textarea
              id="admin-review-reason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value)
                setDeleteError(null)
              }}
              placeholder="Explain why this review is being removed..."
              maxLength={500}
              rows={4}
              disabled={deleting}
              aria-invalid={Boolean(deleteError)}
            />
            <p className="text-xs text-muted-foreground">
              Required. {reason.trim().length}/500 characters.
            </p>
          </div>

          {deleteError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {deleteError}
            </p>
          ) : null}

          <DialogFooter>
            <DialogClose
              render={<Button type="button" variant="outline" />}
              disabled={deleting}
            >
              Cancel
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleDelete()}
              disabled={deleting || !reason.trim()}
            >
              {deleting ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                  Removing...
                </>
              ) : (
                "Remove Review"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
