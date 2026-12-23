"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  BadgeCheck,
  CircleAlert,
  ImageIcon,
  RefreshCw,
  Star,
} from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { Pagination } from "@/components/dashboard/Pagination"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { apiFetch } from "@/lib/api"
import { formatDate } from "@/lib/format"
import type { PageResult, Product } from "@/types/product"

const PAGE_SIZE = 10

const RATING_FILTERS = [
  { label: "All ratings", value: "" },
  { label: "5 stars", value: "5" },
  { label: "4 stars", value: "4" },
  { label: "3 stars", value: "3" },
  { label: "2 stars", value: "2" },
  { label: "1 star", value: "1" },
]

type SellerReview = {
  id: string
  productId: string
  productName: string
  productThumbnail: string | null
  reviewerName: string
  rating: number
  comment: string
  verifiedPurchase: boolean
  createdAt: string
  updatedAt: string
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

export default function SellerReviewsPage() {
  const [productId, setProductId] = useState("")
  const [rating, setRating] = useState("")
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [products, setProducts] = useState<{ id: string; name: string }[]>([])

  const queryKey = JSON.stringify([productId, rating, page, reloadKey])

  const [resultState, setResultState] = useState<{
    key: string
    reviews: SellerReview[]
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

  useEffect(() => {
    let cancelled = false

    const loadProducts = async () => {
      const all: { id: string; name: string }[] = []
      let pageNumber = 1
      let pageCount = 1

      while (pageNumber <= pageCount) {
        const response = await apiFetch<PageResult<Product>>(
          `/seller/products?page=${pageNumber}&limit=50`
        )
        all.push(
          ...(response.data ?? []).map((product) => ({
            id: product.id,
            name: product.name,
          }))
        )
        pageCount = response.totalPages ?? 1
        pageNumber += 1
      }

      if (!cancelled) setProducts(all)
    }

    loadProducts().catch(() => {
      // The rating filter still works if products cannot be loaded.
    })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams()

    if (productId) params.set("productId", productId)
    if (rating) params.set("rating", rating)
    params.set("page", String(page))
    params.set("limit", String(PAGE_SIZE))

    apiFetch<PageResult<SellerReview>>(
      `/seller/reviews?${params.toString()}`,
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
  }, [page, productId, queryKey, rating])

  const productItems = [
    { label: "All products", value: "all" },
    ...products.map((product) => ({ label: product.name, value: product.id })),
  ]

  const clearFilters = () => {
    setProductId("")
    setRating("")
    setPage(1)
  }

  return (
    <>
      <PageHeader
        title="Reviews"
        description="Read what buyers are saying about your products."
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
        <div className="flex flex-col gap-4 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter reviews by rating"
            className="flex flex-wrap gap-2"
          >
            {RATING_FILTERS.map((filter) => {
              const active = rating === filter.value
              return (
                <Button
                  key={filter.label}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  aria-pressed={active}
                  onClick={() => {
                    setRating(filter.value)
                    setPage(1)
                  }}
                >
                  {filter.label}
                </Button>
              )
            })}
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
            <div className="min-w-0 flex-1 lg:w-56 lg:flex-none">
              <Label htmlFor="seller-review-product" className="sr-only">
                Filter reviews by product
              </Label>
              <Select
                items={productItems}
                value={productId || "all"}
                onValueChange={(value) => {
                  const next = String(value ?? "all")
                  setProductId(next === "all" ? "" : next)
                  setPage(1)
                }}
              >
                <SelectTrigger
                  id="seller-review-product"
                  className="h-9 w-full px-3"
                >
                  <SelectValue placeholder="All products" />
                </SelectTrigger>
                <SelectContent>
                  {productItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {productId || rating ? (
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

        <Table className="min-w-[1040px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3">Product</TableHead>
              <TableHead className="px-4 py-3">Customer</TableHead>
              <TableHead className="px-4 py-3">Rating</TableHead>
              <TableHead className="px-4 py-3">Review</TableHead>
              <TableHead className="px-4 py-3">Date</TableHead>
              <TableHead className="px-4 py-3">Verified</TableHead>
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
                    <Skeleton className="h-4 w-28" />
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
                    <Skeleton className="h-5 w-20 rounded-full" />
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
                      onClick={() => setReloadKey((key) => key + 1)}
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
                      {productId || rating
                        ? "Try adjusting your product or rating filters."
                        : "Reviews for your products will appear here."}
                    </p>
                    {productId || rating ? (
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
              reviews.map((review) => {
                const customerName =
                  review.reviewerName?.trim() || "PixelMart buyer"
                const initial =
                  customerName.charAt(0).toUpperCase() || "P"

                return (
                  <TableRow key={review.id}>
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
                        <Link
                          href={`/products/${encodeURIComponent(review.productId)}`}
                          className="line-clamp-2 max-w-52 text-sm font-medium text-foreground hover:text-primary"
                          title={review.productName || "Product"}
                        >
                          {review.productName || "Product"}
                        </Link>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                          aria-hidden="true"
                        >
                          {initial}
                        </span>
                        <span className="truncate text-sm font-medium text-foreground">
                          {customerName}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Stars value={review.rating} />
                        <span className="text-xs font-medium text-muted-foreground">
                          {review.rating}.0
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3 whitespace-normal">
                      <p
                        className="line-clamp-3 max-w-md text-sm leading-relaxed text-foreground/85"
                        title={review.comment}
                      >
                        {review.comment}
                      </p>
                    </TableCell>

                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </TableCell>

                    <TableCell className="px-4 py-3 whitespace-normal">
                      {review.verifiedPurchase ? (
                        <Badge variant="secondary">
                          <BadgeCheck aria-hidden="true" />
                          Verified purchase
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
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
    </>
  )
}
