"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CircleAlert,
  PackageSearch,
  RefreshCw,
  TrendingUp,
} from "lucide-react"

import { ProductCard } from "@/components/products/ProductCard"
import { Reveal } from "@/components/shared/Reveal"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { publicFetch } from "@/lib/api"
import { cn } from "@/lib/utils"
import type { ProductListItem } from "@/types/product"

type HomepageProduct = {
  id: string
  name: string
  slug?: string
  thumbnail?: string | null
  category?: string | null
  categoryName?: string | null
  price: number
  discountPrice?: number | null
  sellerName?: string | null
  ratingAverage?: number | null
  ratingCount?: number | null
  totalSales?: number | null
}

type ProductSectionVariant = "featured" | "trending"

type HomeProductSectionProps = {
  id: string
  title: string
  description: string
  endpoint: string
  viewAllHref: string
  viewAllLabel: string
  variant?: ProductSectionVariant
  maxItems?: number
}

// The homepage API returns the public card fields without sellerId/categorySlug.
// ProductCard does not use those fields, so fill safe placeholders for its type.
function toCardProduct(product: HomepageProduct): ProductListItem {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug ?? "",
    thumbnail: product.thumbnail ?? "",
    category: product.category ?? null,
    categoryName: product.categoryName ?? "Uncategorised",
    categorySlug: null,
    price: product.price,
    discountPrice: product.discountPrice ?? null,
    sellerId: "",
    sellerName: product.sellerName ?? "PixelMart seller",
    ratingAverage: product.ratingAverage ?? 0,
    ratingCount: product.ratingCount ?? 0,
    totalSales: product.totalSales ?? 0,
  }
}

function getGridClass(variant: ProductSectionVariant, count?: number) {
  if (count === 1) {
    return "mx-auto grid max-w-sm grid-cols-1 gap-5 lg:gap-6"
  }
  if (count === 2) {
    return "mx-auto grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6"
  }
  if (count === 3) {
    return "mx-auto grid max-w-5xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
  }
  if (count === 4) {
    return "mx-auto grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6"
  }

  return variant === "trending" && (count === undefined || count >= 7)
    ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4"
    : "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
}

function ProductGridSkeleton({ variant }: { variant: ProductSectionVariant }) {
  const count = variant === "trending" ? 8 : 6

  return (
    <div
      className={getGridClass(variant)}
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-3.5 w-16" />
            </div>
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-1/2" />
            <div className="border-t border-border/70 pt-4">
              <Skeleton className="h-6 w-24" />
            </div>
            <Skeleton className="h-9 w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function HomeProductSection({
  id,
  title,
  description,
  endpoint,
  viewAllHref,
  viewAllLabel,
  variant = "featured",
  maxItems,
}: HomeProductSectionProps) {
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${endpoint}|${reloadKey}`

  const [dataState, setDataState] = useState<{
    key: string
    products: HomepageProduct[]
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasData = dataState?.key === requestKey
  const products = hasData ? dataState.products : []
  const error = errorState?.key === requestKey ? errorState.message : null
  const loading = !hasData && error === null
  const isTrending = variant === "trending"

  useEffect(() => {
    let cancelled = false

    publicFetch<{ data: HomepageProduct[] }>(endpoint)
      .then((response) => {
        if (cancelled) return
        setDataState({ key: requestKey, products: response.data ?? [] })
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
  }, [endpoint, requestKey])

  const visibleProducts =
    typeof maxItems === "number" ? products.slice(0, maxItems) : products

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className={cn(
        "section-y relative overflow-hidden",
        isTrending && "border-y border-border/70 bg-secondary/40"
      )}
    >
      <div className="container">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 id={`${id}-heading`}>{title}</h2>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            {description}
          </p>
        </Reveal>

        <Reveal className="mt-12 lg:mt-14" delay={0.05}>
          {loading ? (
            <ProductGridSkeleton variant={variant} />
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
                  Could not load {title.toLowerCase()}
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
          ) : visibleProducts.length > 0 ? (
            <>
              <div className={getGridClass(variant, visibleProducts.length)}>
                {visibleProducts.map((product) => (
                  <div key={product.id} className="relative h-full">
                    <ProductCard product={toCardProduct(product)} />

                    {isTrending ? (
                      <span className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-foreground/90 px-2.5 py-1 text-[11px] font-semibold text-background shadow-sm">
                        <TrendingUp
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        {(product.totalSales ?? 0) > 0
                          ? `${product.totalSales} sold`
                          : "Trending"}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className="mt-10 flex justify-center">
                <Button
                  variant="outline"
                  render={<Link href={viewAllHref} />}
                  nativeButton={false}
                >
                  {viewAllLabel}
                  <ArrowRight data-icon="inline-end" aria-hidden="true" />
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center shadow-sm">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <PackageSearch className="size-7" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-xl">No {title.toLowerCase()} yet</h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                  New approved products will appear here once creators publish
                  them.
                </p>
              </div>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}
