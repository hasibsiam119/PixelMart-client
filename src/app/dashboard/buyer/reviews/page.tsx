"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  CircleAlert,
  ImageIcon,
  LoaderCircle,
  MessageSquare,
  Pencil,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/PageHeader"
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
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { apiFetch, publicFetch } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { BuyerOrder, BuyerOrderItem } from "@/types/order"
import type { PageResult, ProductReview } from "@/types/product"

const ORDERS_LIMIT = 50
const REVIEWS_LIMIT = 50

type OwnReview = ProductReview & {
  product: BuyerOrderItem | null
}

type ReviewsData = {
  reviews: OwnReview[]
  eligible: BuyerOrderItem[]
}

function Stars({
  value,
  onChange,
  disabled = false,
}: {
  value: number
  onChange?: (value: number) => void
  disabled?: boolean
}) {
  const [hovered, setHovered] = useState<number | null>(null)
  const active = hovered ?? value

  if (!onChange) {
    return (
      <span
        className="inline-flex items-center gap-0.5"
        aria-label={`${value} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              "size-3.5",
              star <= value
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground/35"
            )}
            aria-hidden="true"
          />
        ))}
      </span>
    )
  }

  return (
    <div
      role="radiogroup"
      aria-label="Rating"
      className="flex items-center gap-1"
      onMouseLeave={() => setHovered(null)}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
          disabled={disabled}
          onMouseEnter={() => setHovered(star)}
          onFocus={() => setHovered(star)}
          onBlur={() => setHovered(null)}
          onClick={() => onChange(star)}
          className="rounded-md p-0.5 outline-none transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
        >
          <Star
            className={cn(
              "size-5",
              star <= active
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground/35"
            )}
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  )
}

function ProductCell({ item, productId }: { item: BuyerOrderItem | null; productId: string }) {
  const name = item?.name ?? "Product"
  const thumbnail = item?.thumbnail

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt={name}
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
        href={`/products/${encodeURIComponent(productId)}`}
        className="line-clamp-2 max-w-56 text-sm font-medium text-foreground hover:text-primary"
        title={name}
      >
        {name}
      </Link>
    </div>
  )
}

function validateReviewInput(rating: number, comment: string) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return "Please choose a rating between 1 and 5 stars."
  }
  const text = comment.trim()
  if (text.length < 3 || text.length > 1000) {
    return "Review text must be between 3 and 1000 characters."
  }
  return null
}

async function loadBuyerReviews(userId: string): Promise<ReviewsData> {
  // All paid orders give both the product metadata and review eligibility.
  let orderPage = 1
  let orderPages = 1
  const productMap = new Map<string, BuyerOrderItem>()

  while (orderPage <= orderPages) {
    const response = await apiFetch<PageResult<BuyerOrder>>(
      `/orders/my?status=paid&page=${orderPage}&limit=${ORDERS_LIMIT}`
    )
    for (const order of response.data ?? []) {
      for (const item of order.items ?? []) {
        if (item.productId && !productMap.has(item.productId)) {
          productMap.set(item.productId, item)
        }
      }
    }
    orderPages = response.totalPages ?? 1
    orderPage += 1
  }

  const productIds = Array.from(productMap.keys())
  const reviewGroups = await Promise.all(
    productIds.map(async (productId) => {
      try {
        let page = 1
        let totalPages = 1
        const found: ProductReview[] = []
        while (page <= totalPages) {
          const response = await publicFetch<PageResult<ProductReview>>(
            `/products/${encodeURIComponent(productId)}/reviews?page=${page}&limit=${REVIEWS_LIMIT}`
          )
          found.push(
            ...(response.data ?? []).filter(
              (review) => review.reviewer?.id === userId
            )
          )
          totalPages = response.totalPages ?? 1
          page += 1
        }
        return found
      } catch {
        // Product may no longer be publicly available; skip its reviews.
        return []
      }
    })
  )

  const reviews: OwnReview[] = reviewGroups.flat().map((review) => ({
    ...review,
    product: productMap.get(review.productId) ?? null,
  }))

  const reviewedIds = new Set(reviews.map((review) => review.productId))
  const eligible = Array.from(productMap.values()).filter(
    (item) => !reviewedIds.has(item.productId)
  )

  return { reviews, eligible }
}

export default function BuyerReviewsPage() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const user = session?.user as { id?: string } | undefined
  const userId = user?.id

  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${userId ?? ""}|${reloadKey}`
  const [dataState, setDataState] = useState<
    (ReviewsData & { key: string }) | null
  >(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasData = dataState?.key === requestKey
  const reviews = hasData ? dataState.reviews : []
  const eligible = hasData ? dataState.eligible : []
  const error = errorState?.key === requestKey ? errorState.message : null
  const loading = !hasData && error === null && !isSessionPending && Boolean(userId)

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    loadBuyerReviews(userId)
      .then((data) => {
        if (cancelled) return
        setDataState({ key: requestKey, ...data })
        setErrorState(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorState({
          key: requestKey,
          message: err instanceof Error ? err.message : "Something went wrong",
        })
      })

    return () => {
      cancelled = true
    }
  }, [userId, requestKey])

  const refresh = () => setReloadKey((key) => key + 1)

  // Create review dialog
  const [createOpen, setCreateOpen] = useState(false)
  const [createProductId, setCreateProductId] = useState("")
  const [createRating, setCreateRating] = useState(5)
  const [createComment, setCreateComment] = useState("")
  const [createError, setCreateError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  const openCreate = () => {
    setCreateProductId(eligible[0]?.productId ?? "")
    setCreateRating(5)
    setCreateComment("")
    setCreateError(null)
    setCreateOpen(true)
  }

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (creating) return

    if (!createProductId) {
      setCreateError("Please select a purchased product to review.")
      return
    }
    const validationError = validateReviewInput(createRating, createComment)
    if (validationError) {
      setCreateError(validationError)
      return
    }

    setCreating(true)
    setCreateError(null)

    try {
      await apiFetch(
        `/products/${encodeURIComponent(createProductId)}/reviews`,
        {
          method: "POST",
          body: JSON.stringify({
            rating: createRating,
            comment: createComment.trim(),
          }),
        }
      )
      toast.success("Review submitted")
      setCreateOpen(false)
      refresh()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not submit your review."
      setCreateError(message)
      toast.error(message)
    } finally {
      setCreating(false)
    }
  }

  // Edit review dialog
  const [editTarget, setEditTarget] = useState<OwnReview | null>(null)
  const [editRating, setEditRating] = useState(5)
  const [editComment, setEditComment] = useState("")
  const [editError, setEditError] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  const startEdit = (review: OwnReview) => {
    setEditTarget(review)
    setEditRating(review.rating)
    setEditComment(review.comment)
    setEditError(null)
  }

  const closeEdit = () => {
    if (updating) return
    setEditTarget(null)
    setEditError(null)
  }

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editTarget || updating) return

    const validationError = validateReviewInput(editRating, editComment)
    if (validationError) {
      setEditError(validationError)
      return
    }

    setUpdating(true)
    setEditError(null)

    try {
      await apiFetch(
        `/products/${encodeURIComponent(editTarget.productId)}/reviews/${encodeURIComponent(editTarget.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            rating: editRating,
            comment: editComment.trim(),
          }),
        }
      )
      toast.success("Review updated")
      setEditTarget(null)
      refresh()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not update your review."
      setEditError(message)
      toast.error(message)
    } finally {
      setUpdating(false)
    }
  }

  // Delete confirmation dialog
  const [deleteTarget, setDeleteTarget] = useState<OwnReview | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return
    setDeleting(true)

    try {
      await apiFetch(
        `/products/${encodeURIComponent(deleteTarget.productId)}/reviews/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      )
      toast.success("Review deleted")
      setDeleteTarget(null)
      refresh()
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete your review."
      )
    } finally {
      setDeleting(false)
    }
  }

  const productItems = eligible.map((item) => ({
    label: item.name,
    value: item.productId,
  }))

  return (
    <>
      <PageHeader
        title="My Reviews"
        description="See and manage the reviews you have written."
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={refresh}
              disabled={loading}
            >
              <RefreshCw aria-hidden="true" />
              Refresh
            </Button>
            <Button
              type="button"
              onClick={openCreate}
              disabled={loading || isSessionPending || eligible.length === 0}
            >
              Write a Review
            </Button>
          </div>
        }
      />

      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <Table className="min-w-[900px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3">Product</TableHead>
              <TableHead className="px-4 py-3">Rating</TableHead>
              <TableHead className="px-4 py-3">Review</TableHead>
              <TableHead className="px-4 py-3">Date</TableHead>
              <TableHead className="px-4 py-3 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading || isSessionPending ? (
              Array.from({ length: 4 }).map((_, index) => (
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
                    <Skeleton className="h-4 w-48" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Skeleton className="h-7 w-16 rounded-full" />
                      <Skeleton className="h-7 w-16 rounded-full" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : error ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={5}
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
                      onClick={refresh}
                    >
                      Retry
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : reviews.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={5}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <MessageSquare className="size-5" aria-hidden="true" />
                    </div>
                    <p className="font-medium text-foreground">
                      No reviews yet
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {eligible.length > 0
                        ? "You have purchased products waiting for your review."
                        : "Reviews you write for purchased products will appear here."}
                    </p>
                    {eligible.length > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={openCreate}
                      >
                        Write a Review
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        render={<Link href="/explore" />}
                        nativeButton={false}
                      >
                        Explore Products
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              reviews.map((review) => (
                <TableRow key={review.id}>
                  <TableCell className="px-4 py-3 whitespace-normal">
                    <ProductCell
                      item={review.product}
                      productId={review.productId}
                    />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Stars value={review.rating} />
                  </TableCell>
                  <TableCell className="px-4 py-3 whitespace-normal">
                    <p className="line-clamp-3 max-w-md text-sm leading-relaxed text-foreground/85">
                      {review.comment}
                    </p>
                  </TableCell>
                  <TableCell className="px-4 py-3 text-muted-foreground">
                    {formatDate(review.updatedAt || review.createdAt)}
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => startEdit(review)}
                        aria-label="Edit review"
                      >
                        <Pencil aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="xs"
                        onClick={() => setDeleteTarget(review)}
                        aria-label="Delete review"
                      >
                        <Trash2 aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Write review dialog */}
      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          if (!open && !creating) setCreateOpen(false)
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <form onSubmit={handleCreate} noValidate className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Write a Review</DialogTitle>
              <DialogDescription>
                Share your experience with a product you purchased.
              </DialogDescription>
            </DialogHeader>

            {eligible.length === 0 ? (
              <p className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
                You have no purchased products awaiting a review.
              </p>
            ) : (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="review-product">Purchased product</Label>
                  <Select
                    items={productItems}
                    value={createProductId || null}
                    onValueChange={(value) => {
                      setCreateProductId((value as string | null) ?? "")
                      setCreateError(null)
                    }}
                    disabled={creating}
                  >
                    <SelectTrigger
                      id="review-product"
                      className="h-10 w-full px-3"
                    >
                      <SelectValue placeholder="Select a product" />
                    </SelectTrigger>
                    <SelectContent>
                      {eligible.map((item) => (
                        <SelectItem key={item.productId} value={item.productId}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Rating</Label>
                  <Stars
                    value={createRating}
                    onChange={(value) => {
                      setCreateRating(value)
                      setCreateError(null)
                    }}
                    disabled={creating}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="review-comment">Review</Label>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {createComment.length}/1000
                    </span>
                  </div>
                  <Textarea
                    id="review-comment"
                    value={createComment}
                    onChange={(event) => {
                      setCreateComment(event.target.value)
                      setCreateError(null)
                    }}
                    rows={4}
                    maxLength={1000}
                    disabled={creating}
                    placeholder="Share your experience with this product..."
                  />
                </div>

                {createError ? (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                  >
                    <CircleAlert
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    {createError}
                  </p>
                ) : null}
              </>
            )}

            <DialogFooter>
              <DialogClose
                render={<Button type="button" variant="outline" />}
                disabled={creating}
              >
                Cancel
              </DialogClose>
              {eligible.length > 0 ? (
                <Button type="submit" disabled={creating}>
                  {creating ? (
                    <>
                      <LoaderCircle className="animate-spin" aria-hidden="true" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Review"
                  )}
                </Button>
              ) : null}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit review dialog */}
      <Dialog
        open={editTarget !== null}
        onOpenChange={(open) => {
          if (!open) closeEdit()
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <form onSubmit={handleUpdate} noValidate className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Edit Review</DialogTitle>
              <DialogDescription>
                {editTarget?.product?.name ?? "Update your rating and review."}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5">
              <Label>Rating</Label>
              <Stars
                value={editRating}
                onChange={(value) => {
                  setEditRating(value)
                  setEditError(null)
                }}
                disabled={updating}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="edit-review-comment">Review</Label>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {editComment.length}/1000
                </span>
              </div>
              <Textarea
                id="edit-review-comment"
                value={editComment}
                onChange={(event) => {
                  setEditComment(event.target.value)
                  setEditError(null)
                }}
                rows={4}
                maxLength={1000}
                disabled={updating}
                placeholder="Share your experience with this product..."
              />
            </div>

            {editError ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
              >
                <CircleAlert
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                {editError}
              </p>
            ) : null}

            <DialogFooter>
              <DialogClose
                render={<Button type="button" variant="outline" />}
                disabled={updating}
              >
                Cancel
              </DialogClose>
              <Button type="submit" disabled={updating}>
                {updating ? (
                  <>
                    <LoaderCircle className="animate-spin" aria-hidden="true" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete review</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete your review
              {deleteTarget?.product?.name
                ? ` for ${deleteTarget.product.name}`
                : ""}
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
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
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                  Deleting...
                </>
              ) : (
                "Delete Review"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
