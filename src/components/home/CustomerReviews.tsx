"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowRight,
  BadgeCheck,
  CircleAlert,
  ImageIcon,
  MessageSquare,
  RefreshCw,
  Star,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { publicFetch } from "@/lib/api"
import { formatDate } from "@/lib/format"

type HomepageReview = {
  id: string
  reviewerName?: string | null
  rating: number
  comment: string
  productId: string
  productName?: string | null
  productThumbnail?: string | null
  verifiedPurchase: boolean
  createdAt: string
}

function Stars({ value }: { value: number }) {
  const rounded = Math.max(0, Math.min(5, Math.round(value)))

  return (
    <span
      className="inline-flex shrink-0 items-center gap-0.5"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={
            star <= rounded
              ? "size-3.5 fill-amber-400 text-amber-400"
              : "size-3.5 text-muted-foreground/35"
          }
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

function ReviewsSkeleton() {
  return (
    <div
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading customer reviews"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="mt-4 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-border p-3">
            <Skeleton className="h-10 w-14 shrink-0 rounded-md" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function CustomerReviews() {
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `customer-reviews|${reloadKey}`

  const [dataState, setDataState] = useState<{
    key: string
    reviews: HomepageReview[]
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasData = dataState?.key === requestKey
  const reviews = hasData ? dataState.reviews : []
  const error = errorState?.key === requestKey ? errorState.message : null
  const loading = !hasData && error === null

  useEffect(() => {
    let cancelled = false

    publicFetch<{ data: HomepageReview[] }>("/homepage/customer-reviews")
      .then((response) => {
        if (cancelled) return
        setDataState({ key: requestKey, reviews: response.data ?? [] })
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
  }, [requestKey])

  return (
    <section
      aria-labelledby="customer-reviews-heading"
      className="section-y relative overflow-hidden"
    >
      <div className="container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="customer-reviews-heading">Customer Reviews</h2>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            Genuine feedback from verified buyers across the PixelMart
            marketplace.
          </p>
        </div>

        <div className="mt-12 lg:mt-14">
          {loading ? (
            <ReviewsSkeleton />
          ) : error ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center shadow-sm"
            >
              <div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <CircleAlert className="size-6" aria-hidden="true" />
              </div>
              <div>
                <p className="font-semibold text-foreground">
                  Could not load customer reviews
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{error}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setReloadKey((key) => key + 1)}
              >
                <RefreshCw data-icon="inline-start" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : reviews.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => {
                const reviewerName =
                  review.reviewerName?.trim() || "PixelMart buyer"
                const initial = reviewerName.charAt(0).toUpperCase() || "P"
                const productName = review.productName || "View product"

                return (
                  <article
                    key={review.id}
                    className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar className="size-10">
                          <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                            {initial}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p
                            className="truncate font-semibold text-foreground"
                            title={reviewerName}
                          >
                            {reviewerName}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
                            <span>{formatDate(review.createdAt)}</span>
                            {review.verifiedPurchase ? (
                              <span className="inline-flex items-center gap-1 font-medium text-primary">
                                <BadgeCheck
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                Verified purchase
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <Stars value={review.rating} />
                    </div>

                    <p className="mt-4 flex-1 text-sm leading-relaxed whitespace-pre-line text-foreground/85">
                      {review.comment}
                    </p>

                    <Link
                      href={`/products/${encodeURIComponent(review.productId)}`}
                      className="group mt-5 flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3 transition-colors hover:border-primary/30 hover:bg-primary/5"
                    >
                      <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                        {review.productThumbnail ? (
                          <Image
                            src={review.productThumbnail}
                            alt={productName}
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

                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                          Product
                        </p>
                        <p
                          className="truncate text-sm font-medium text-foreground transition-colors group-hover:text-primary"
                          title={productName}
                        >
                          {productName}
                        </p>
                      </div>

                      <ArrowRight
                        className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </Link>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center shadow-sm">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <MessageSquare className="size-7" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-xl">No customer reviews yet</h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                  Verified buyer reviews will appear here once customers share
                  feedback.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
