"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BadgeCheck,
  CircleAlert,
  LoaderCircle,
  MessageSquare,
  Pencil,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { Pagination } from "@/components/dashboard/Pagination"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { apiFetch, publicFetch } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { PageResult, ProductReview } from "@/types/product"

const REVIEWS_PER_PAGE = 5
const REVIEW_FETCH_LIMIT = 50

type SessionUser = {
  id?: string
  role?: string
}

type ProductReviewsProps = {
  productId: string
  productName: string
  sellerId: string
  ratingAverage: number
  ratingCount: number
  /** Called after create/update/delete so the product rating stays in sync. */
  onRatingChanged: () => Promise<void> | void
}

function Stars({ value, className }: { value: number; className?: string }) {
  const rounded = Math.round(value)

  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${rounded} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            className ?? "size-4",
            star <= rounded
              ? "fill-amber-400 text-amber-400"
              : "text-muted-foreground/35"
          )}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

function RatingInput({
  value,
  onChange,
  disabled = false,
}: {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}) {
  const [hovered, setHovered] = useState<number | null>(null)
  const active = hovered ?? value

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
              "size-6",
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

function ReviewCard({ review }: { review: ProductReview }) {
  const name = review.reviewer?.name?.trim() || "PixelMart buyer"
  const initial = name.charAt(0).toUpperCase() || "P"
  const edited = Boolean(
    review.updatedAt &&
      review.createdAt &&
      new Date(review.updatedAt).getTime() !==
        new Date(review.createdAt).getTime()
  )

  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="size-10">
            {review.reviewer?.image ? (
              <AvatarImage src={review.reviewer.image} alt={name} />
            ) : null}
            <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
              {initial}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">{name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatDate(review.createdAt)}
              {edited ? " · Edited" : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1">
          <Stars value={review.rating} className="size-3.5" />
          {review.verifiedPurchase ? (
            <Badge variant="secondary">
              <BadgeCheck aria-hidden="true" />
              Verified purchase
            </Badge>
          ) : null}
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-foreground/85">
        {review.comment}
      </p>
    </article>
  )
}

function ReviewsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true">
      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-border bg-card p-5"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-3/4" />
        </div>
      ))}
    </div>
  )
}

/**
 * Public reviews section. Backend authorization decides who may create, update
 * or delete a review; the UI only reflects the returned state.
 */
export function ProductReviews({
  productId,
  productName,
  sellerId,
  ratingAverage,
  ratingCount,
  onRatingChanged,
}: ProductReviewsProps) {
  const pathname = usePathname()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const user = session?.user as unknown as SessionUser | undefined
  const role = user?.role ?? "buyer"
  const isBuyer = Boolean(session) && role === "buyer"
  const isOwnProduct = Boolean(user?.id && user.id === sellerId)

  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${productId}|${reloadKey}`
  const [reviewsState, setReviewsState] = useState<{
    key: string
    reviews: ProductReview[]
  } | null>(null)
  const [reviewErrorState, setReviewErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasReviews = reviewsState?.key === requestKey
  const reviews = hasReviews ? reviewsState.reviews : []
  const reviewError =
    reviewErrorState?.key === requestKey ? reviewErrorState.message : null
  const reviewsLoading = !hasReviews && reviewError === null

  const [reviewPage, setReviewPage] = useState(1)

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editRating, setEditRating] = useState(5)
  const [editComment, setEditComment] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)
  const [updateError, setUpdateError] = useState<string | null>(null)

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const loginHref = `/login?callbackUrl=${encodeURIComponent(
    pathname || `/products/${productId}`
  )}`

  const loadAllReviews = useCallback(async (): Promise<ProductReview[]> => {
    const base = `/products/${encodeURIComponent(productId)}/reviews`
    const first = await publicFetch<PageResult<ProductReview>>(
      `${base}?page=1&limit=${REVIEW_FETCH_LIMIT}`
    )

    let all = first.data ?? []
    const totalPages = first.totalPages ?? 1

    if (totalPages > 1) {
      const rest = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, index) =>
          publicFetch<PageResult<ProductReview>>(
            `${base}?page=${index + 2}&limit=${REVIEW_FETCH_LIMIT}`
          )
        )
      )
      for (const page of rest) {
        all = all.concat(page.data ?? [])
      }
    }

    return all
  }, [productId])

  useEffect(() => {
    let cancelled = false

    loadAllReviews()
      .then((items) => {
        if (cancelled) return
        setReviewsState({ key: requestKey, reviews: items })
        setReviewErrorState(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setReviewErrorState({
          key: requestKey,
          message: err instanceof Error ? err.message : "Something went wrong",
        })
      })

    return () => {
      cancelled = true
    }
  }, [loadAllReviews, requestKey])

  const userId = user?.id
  const ownReview = userId
    ? reviews.find((review) => review.reviewer?.id === userId)
    : undefined
  const otherReviews = ownReview
    ? reviews.filter((review) => review.id !== ownReview.id)
    : reviews

  const totalReviewPages = Math.max(
    1,
    Math.ceil(otherReviews.length / REVIEWS_PER_PAGE)
  )
  const currentReviewPage = Math.min(reviewPage, totalReviewPages)
  const visibleReviews = otherReviews.slice(
    (currentReviewPage - 1) * REVIEWS_PER_PAGE,
    currentReviewPage * REVIEWS_PER_PAGE
  )

  const refreshAfterChange = async () => {
    setReviewPage(1)
    setReloadKey((key) => key + 1)
    await onRatingChanged()
  }

  const resetEditing = () => {
    setEditingId(null)
    setUpdateError(null)
    setConfirmDeleteId(null)
  }

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isCreating) return

    const text = comment.trim()
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      setCreateError("Please choose a rating between 1 and 5 stars.")
      return
    }
    if (text.length < 3 || text.length > 1000) {
      setCreateError("Review text must be between 3 and 1000 characters.")
      return
    }

    setIsCreating(true)
    setCreateError(null)

    try {
      await apiFetch(`/products/${encodeURIComponent(productId)}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating, comment: text }),
      })
      toast.success("Review submitted")
      setRating(5)
      setComment("")
      await refreshAfterChange()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not submit your review."
      setCreateError(message)
      toast.error(message)
    } finally {
      setIsCreating(false)
    }
  }

  const startEditing = (review: ProductReview) => {
    setEditingId(review.id)
    setEditRating(review.rating)
    setEditComment(review.comment)
    setUpdateError(null)
    setConfirmDeleteId(null)
  }

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editingId || isUpdating) return

    const text = editComment.trim()
    if (!Number.isInteger(editRating) || editRating < 1 || editRating > 5) {
      setUpdateError("Please choose a rating between 1 and 5 stars.")
      return
    }
    if (text.length < 3 || text.length > 1000) {
      setUpdateError("Review text must be between 3 and 1000 characters.")
      return
    }

    setIsUpdating(true)
    setUpdateError(null)

    try {
      await apiFetch(
        `/products/${encodeURIComponent(productId)}/reviews/${encodeURIComponent(editingId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ rating: editRating, comment: text }),
        }
      )
      toast.success("Review updated")
      resetEditing()
      await refreshAfterChange()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not update your review."
      setUpdateError(message)
      toast.error(message)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDelete = async (reviewId: string) => {
    if (deletingId) return
    setDeletingId(reviewId)

    try {
      await apiFetch(
        `/products/${encodeURIComponent(productId)}/reviews/${encodeURIComponent(reviewId)}`,
        { method: "DELETE" }
      )
      toast.success("Review deleted")
      resetEditing()
      await refreshAfterChange()
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not delete your review."
      toast.error(message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section id="reviews" className="mt-14 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl">Reviews</h2>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Stars value={ratingAverage} />
            {ratingCount > 0 ? (
              <>
                <span className="font-semibold text-foreground">
                  {ratingAverage.toFixed(1)} out of 5
                </span>
                <span>
                  ({ratingCount} {ratingCount === 1 ? "review" : "reviews"})
                </span>
              </>
            ) : (
              <span>No reviews yet</span>
            )}
          </div>
        </div>
      </div>

      {/* Signed-in buyer actions */}
      {isSessionPending || reviewsLoading ? (
        <Skeleton className="mt-6 h-28 w-full rounded-2xl" />
      ) : !session ? (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-muted/40 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-foreground">
              Bought {productName}?
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Log in to your buyer account to leave a review.
            </p>
          </div>
          <Button render={<Link href={loginHref} />} nativeButton={false}>
            Login to review
          </Button>
        </div>
      ) : !isBuyer ? (
        <p className="mt-6 rounded-2xl border border-border bg-muted/40 p-5 text-sm text-muted-foreground">
          Only buyer accounts can leave reviews.
        </p>
      ) : isOwnProduct ? (
        <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          You cannot review your own product.
        </p>
      ) : ownReview ? (
        <div className="mt-6 rounded-3xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg">Your review</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Only you can edit or delete this review.
              </p>
            </div>
            {editingId !== ownReview.id ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => startEditing(ownReview)}
                  disabled={Boolean(deletingId)}
                >
                  <Pencil data-icon="inline-start" aria-hidden="true" />
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setConfirmDeleteId(ownReview.id)}
                  disabled={Boolean(deletingId)}
                >
                  <Trash2 data-icon="inline-start" aria-hidden="true" />
                  Delete
                </Button>
              </div>
            ) : null}
          </div>

          {confirmDeleteId === ownReview.id &&
          editingId !== ownReview.id ? (
            <div
              role="alert"
              className="mt-4 flex flex-col gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm text-foreground">
                Delete your review? This action cannot be undone.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(ownReview.id)}
                  disabled={deletingId === ownReview.id}
                >
                  {deletingId === ownReview.id ? (
                    <>
                      <LoaderCircle
                        className="animate-spin"
                        aria-hidden="true"
                      />
                      Deleting...
                    </>
                  ) : (
                    "Confirm delete"
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmDeleteId(null)}
                  disabled={deletingId === ownReview.id}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : null}

          {editingId === ownReview.id ? (
            <form onSubmit={handleUpdate} noValidate className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label>Rating</Label>
                <RatingInput
                  value={editRating}
                  onChange={setEditRating}
                  disabled={isUpdating}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="edit-review-comment">Review</Label>
                <Textarea
                  id="edit-review-comment"
                  value={editComment}
                  onChange={(event) => setEditComment(event.target.value)}
                  rows={4}
                  maxLength={1000}
                  disabled={isUpdating}
                  placeholder="Share your experience with this product..."
                />
              </div>

              {updateError ? (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                >
                  <CircleAlert
                    className="mt-0.5 size-4 shrink-0"
                    aria-hidden="true"
                  />
                  {updateError}
                </p>
              ) : null}

              <div className="flex flex-wrap gap-2">
                <Button type="submit" size="sm" disabled={isUpdating}>
                  {isUpdating ? (
                    <>
                      <LoaderCircle
                        className="animate-spin"
                        aria-hidden="true"
                      />
                      Saving...
                    </>
                  ) : (
                    "Save changes"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resetEditing}
                  disabled={isUpdating}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="mt-4">
              <ReviewCard review={ownReview} />
            </div>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleCreate}
          noValidate
          className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <h3 className="text-lg">Write a review</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Only verified buyers who purchased this product can submit a review.
          </p>

          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Label>Rating</Label>
              <RatingInput
                value={rating}
                onChange={setRating}
                disabled={isCreating}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="review-comment">Review</Label>
                <span className="text-xs text-muted-foreground">
                  {comment.trim().length}/1000
                </span>
              </div>
              <Textarea
                id="review-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                rows={4}
                maxLength={1000}
                disabled={isCreating}
                placeholder="Share what you liked about this product..."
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

            <Button type="submit" disabled={isCreating}>
              {isCreating ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                "Submit review"
              )}
            </Button>
          </div>
        </form>
      )}

      {/* Reviews list */}
      <div className="mt-8">
        {reviewsLoading ? (
          <ReviewsSkeleton />
        ) : reviewError ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-8 text-center"
          >
            <CircleAlert className="size-8 text-destructive" aria-hidden="true" />
            <div>
              <p className="font-medium text-foreground">
                Could not load reviews
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {reviewError}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              <RefreshCw data-icon="inline-start" aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : otherReviews.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <MessageSquare className="size-6" aria-hidden="true" />
            </div>
            <div>
              <p className="font-semibold text-foreground">
                {ownReview ? "No other reviews yet" : "No reviews yet"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {ownReview
                  ? "Other verified buyers haven't shared their experience yet."
                  : "Verified buyers can share their experience after purchasing."}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {visibleReviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>

            {totalReviewPages > 1 ? (
              <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-card">
                <Pagination
                  page={currentReviewPage}
                  totalPages={totalReviewPages}
                  total={otherReviews.length}
                  onPageChange={setReviewPage}
                />
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  )
}
