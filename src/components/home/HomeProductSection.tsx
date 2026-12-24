"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowRight,
  ArrowUpRight,
  CircleAlert,
  ImageIcon,
  PackageSearch,
  RefreshCw,
  Star,
  TrendingUp,
} from "lucide-react"

import { ProductCard } from "@/components/products/ProductCard"
import { Reveal } from "@/components/shared/Reveal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { publicFetch } from "@/lib/api"
import { formatPrice } from "@/lib/format"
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

function productHref(product: HomepageProduct) {
  return `/products/${encodeURIComponent(product.slug || product.id)}`
}

function getPriceInfo(product: HomepageProduct) {
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price
  return {
    price: hasDiscount ? (product.discountPrice as number) : product.price,
    hasDiscount,
  }
}

function ProductRating({ product }: { product: HomepageProduct }) {
  const count = product.ratingCount ?? 0
  const average = Number(product.ratingAverage ?? 0)

  if (count <= 0 && average <= 0) {
    return <span className="text-xs text-muted-foreground">No ratings yet</span>
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
      <span className="font-semibold text-foreground">{average.toFixed(1)}</span>
      {count > 0 ? <span>({count})</span> : null}
    </span>
  )
}

function SpotlightHeader({
  id,
  title,
  description,
  viewAllHref,
}: {
  id: string
  title: string
  description: string
  viewAllHref: string
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="max-w-xl">
        <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase">
          01 / Featured
        </p>
        <h2 id={`${id}-heading`} className="mt-2">
          {title}
        </h2>
        <p className="mt-3 text-base text-muted-foreground">{description}</p>
      </div>
      <Link
        href={viewAllHref}
        className="group inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors duration-200 outline-none hover:border-primary/40 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        View all
        <ArrowRight
          className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
    </div>
  )
}

function SpotlightLargeCard({ product }: { product: HomepageProduct }) {
  const { price, hasDiscount } = getPriceInfo(product)
  const sellerName = product.sellerName || "PixelMart seller"
  const sellerInitial = sellerName.charAt(0).toUpperCase() || "S"

  return (
    <Link
      href={productHref(product)}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 outline-none hover:border-primary/30 hover:shadow-[0_24px_55px_-28px_rgba(20,18,43,0.4)] focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-muted-foreground">
            <ImageIcon className="size-10" aria-hidden="true" />
          </span>
        )}

        <Badge
          variant="secondary"
          className="absolute top-4 left-4 bg-card/90 backdrop-blur-sm"
        >
          {product.categoryName || "Uncategorised"}
        </Badge>

        <span className="absolute right-4 bottom-4 -rotate-6 rounded-xl bg-highlight px-3.5 py-2 font-heading text-lg leading-none font-bold text-foreground shadow-lg transition-transform duration-300 group-hover:-rotate-3">
          {formatPrice(price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-xl leading-snug font-bold sm:text-2xl">
          {product.name}
        </h3>

        <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
          <span
            className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary"
            aria-hidden="true"
          >
            {sellerInitial}
          </span>
          <span className="truncate">{sellerName}</span>
          {hasDiscount ? (
            <span className="ml-auto shrink-0 text-xs line-through">
              {formatPrice(product.price)}
            </span>
          ) : null}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-5">
          <ProductRating product={product} />
          <span className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/25 transition-colors duration-200 group-hover:bg-primary/90">
            View Details
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  )
}

function SpotlightRow({ product }: { product: HomepageProduct }) {
  const { price, hasDiscount } = getPriceInfo(product)
  const sellerName = product.sellerName || "PixelMart seller"

  return (
    <Link
      href={productHref(product)}
      className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-3.5 shadow-sm transition-all duration-200 outline-none hover:border-primary/40 hover:bg-primary/[0.03] hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-24">
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            unoptimized
            sizes="96px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-muted-foreground">
            <ImageIcon className="size-5" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 text-sm leading-snug font-semibold transition-colors duration-200 group-hover:text-primary">
          {product.name}
        </h3>
        <p className="mt-1.5 truncate text-xs text-muted-foreground">
          {sellerName}
        </p>
        <div className="mt-2">
          <ProductRating product={product} />
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="font-heading text-base font-bold text-foreground">
          {formatPrice(price)}
        </span>
        {hasDiscount ? (
          <span className="text-xs text-muted-foreground line-through">
            {formatPrice(product.price)}
          </span>
        ) : null}
        <span className="flex size-8 items-center justify-center rounded-full bg-secondary text-foreground transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}

function SpotlightLayout({ products }: { products: HomepageProduct[] }) {
  if (products.length === 0) return null
  const [first, ...rest] = products
  const rows = rest.slice(0, 3)

  return (
    <div className="mt-10 grid gap-5 lg:grid-cols-5 lg:gap-6">
      <Reveal
        className={rows.length > 0 ? "lg:col-span-3" : "lg:col-span-5"}
      >
        <SpotlightLargeCard product={first} />
      </Reveal>

      {rows.length > 0 ? (
        <div className="flex flex-col gap-4 lg:col-span-2">
          {rows.map((product, index) => (
            <Reveal key={product.id} delay={(index + 1) * 0.06} className="h-full">
              <SpotlightRow product={product} />
            </Reveal>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function SpotlightSkeleton() {
  return (
    <div
      className="mt-10 grid gap-5 lg:grid-cols-5 lg:gap-6"
      aria-busy="true"
      aria-label="Loading featured products"
    >
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:col-span-3">
        <Skeleton className="aspect-[16/10] w-full rounded-none" />
        <div className="space-y-3 p-6">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-4 w-44" />
          <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-5">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-11 w-36 rounded-full" />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4 lg:col-span-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-1 items-center gap-4 rounded-2xl border border-border bg-card p-3.5 shadow-sm"
          >
            <Skeleton className="size-20 shrink-0 rounded-xl sm:size-24" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-16" />
          </div>
        ))}
      </div>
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

  if (!isTrending) {
    return (
      <section
        aria-labelledby={`${id}-heading`}
        className={cn("section-y relative overflow-hidden")}
      >
        <div className="container">
          <Reveal>
            <SpotlightHeader
              id={id}
              title={title}
              description={description}
              viewAllHref={viewAllHref}
            />
          </Reveal>

          {loading ? (
            <Reveal delay={0.05}>
              <SpotlightSkeleton />
            </Reveal>
          ) : error ? (
            <Reveal className="mt-10" delay={0.05}>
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
            </Reveal>
          ) : visibleProducts.length > 0 ? (
            <SpotlightLayout products={visibleProducts} />
          ) : (
            <Reveal className="mt-10" delay={0.05}>
              <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center shadow-sm">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <PackageSearch className="size-7" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-xl">No {title.toLowerCase()} yet</h3>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                    New approved products will appear here once creators
                    publish them.
                  </p>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>
    )
  }

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="section-y relative overflow-hidden border-y border-border/70 bg-secondary/40"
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

                    <span className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-foreground/90 px-2.5 py-1 text-[11px] font-semibold text-background shadow-sm">
                      <TrendingUp className="size-3.5" aria-hidden="true" />
                      {(product.totalSales ?? 0) > 0
                        ? `${product.totalSales} sold`
                        : "Trending"}
                    </span>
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
