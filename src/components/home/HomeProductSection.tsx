"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Flame,
  ImageIcon,
  PackageSearch,
  RefreshCw,
  Star,
} from "lucide-react"

import { Reveal } from "@/components/shared/Reveal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { publicFetch } from "@/lib/api"
import { formatPrice } from "@/lib/format"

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
      <Star
        className="size-3.5 fill-amber-400 text-amber-400"
        aria-hidden="true"
      />
      <span className="font-semibold text-foreground">{average.toFixed(1)}</span>
      {count > 0 ? <span>({count})</span> : null}
    </span>
  )
}

/* ------------------------------ Featured ------------------------------ */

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
      <Reveal className={rows.length > 0 ? "lg:col-span-3" : "lg:col-span-5"}>
        <SpotlightLargeCard product={first} />
      </Reveal>

      {rows.length > 0 ? (
        <div className="flex flex-col gap-4 lg:col-span-2">
          {rows.map((product, index) => (
            <Reveal key={product.id} delay={(index + 1) * 0.06}>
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
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-3.5 shadow-sm"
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

/* ------------------------------ Trending ------------------------------ */

function TrendingHeader({
  id,
  title,
  description,
  viewAllHref,
  onScroll,
}: {
  id: string
  title: string
  description: string
  viewAllHref: string
  onScroll: (direction: number) => void
}) {
  return (
    <Reveal>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <Flame className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id={`${id}-heading`} className="text-white">
              {title}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/70 sm:text-base">
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onScroll(-1)}
            aria-label="Scroll trending products left"
            className="hidden size-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-highlight hover:text-highlight focus-visible:ring-3 focus-visible:ring-highlight/50 focus-visible:outline-none dark:border-white/10 dark:bg-white/10 dark:hover:ring-2 dark:hover:ring-highlight/60 md:inline-flex"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onScroll(1)}
            aria-label="Scroll trending products right"
            className="hidden size-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-highlight hover:text-highlight focus-visible:ring-3 focus-visible:ring-highlight/50 focus-visible:outline-none dark:border-white/10 dark:bg-white/10 dark:hover:ring-2 dark:hover:ring-highlight/60 md:inline-flex"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
          <Link
            href={viewAllHref}
            className="group inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-highlight hover:text-highlight focus-visible:ring-3 focus-visible:ring-highlight/50 focus-visible:outline-none dark:border-white/30 dark:bg-transparent"
          >
            View all
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </Reveal>
  )
}

function TrendingCard({
  product,
  rank,
  maxSales,
}: {
  product: HomepageProduct
  rank: number
  maxSales: number
}) {
  const { price, hasDiscount } = getPriceInfo(product)
  const sales = product.totalSales ?? 0
  const progress = maxSales > 0 ? Math.min(100, (sales / maxSales) * 100) : 0
  const ratingCount = product.ratingCount ?? 0
  const ratingAverage = Number(product.ratingAverage ?? 0)
  const hasRating = ratingCount > 0 || ratingAverage > 0

  return (
    <Link
      href={productHref(product)}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-4 text-white transition-all duration-300 outline-none hover:-translate-y-1 hover:border-highlight hover:bg-white/[0.07] focus-visible:ring-3 focus-visible:ring-highlight/50 dark:bg-surface-dark-card dark:hover:bg-surface-dark-card"
    >
      <div className="relative pt-8">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-2 font-heading text-7xl leading-none font-black text-transparent opacity-50 select-none [-webkit-text-stroke:2px_var(--highlight)] dark:opacity-100 dark:[-webkit-text-stroke:2px_#ffffff26]"
        >
          #{rank}
        </span>

        <div className="relative z-10 aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-white/10">
          {product.thumbnail ? (
            <Image
              src={product.thumbnail}
              alt={product.name}
              fill
              unoptimized
              sizes="300px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-white/60">
              <ImageIcon className="size-8" aria-hidden="true" />
            </span>
          )}
        </div>

        {hasRating ? (
          <span className="absolute top-11 right-3 z-20 inline-flex items-center gap-1 rounded-full bg-surface-dark/85 px-2 py-1 text-[11px] font-semibold text-highlight backdrop-blur-sm">
            <Star
              className="size-3 fill-highlight text-highlight"
              aria-hidden="true"
            />
            {ratingAverage.toFixed(1)}
          </span>
        ) : null}
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <h3 className="line-clamp-2 text-lg leading-snug font-semibold text-white transition-colors duration-200 group-hover:text-highlight">
          {product.name}
        </h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className="font-heading text-xl font-bold text-highlight">
            {formatPrice(price)}
          </span>
          {hasDiscount ? (
            <span className="text-xs text-white/60 line-through">
              {formatPrice(product.price)}
            </span>
          ) : null}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-accent">
              <Flame className="size-3.5" aria-hidden="true" />
              {sales.toLocaleString()} sold
            </span>
            <span className="truncate text-white/70">
              {product.sellerName || "PixelMart seller"}
            </span>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </Link>
  )
}

function TrendingSkeleton() {
  return (
    <div
      className="mt-8 flex gap-4 overflow-hidden pt-5 pb-3"
      aria-busy="true"
      aria-label="Loading trending products"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="w-[300px] shrink-0 rounded-3xl border border-white/10 bg-white/[0.04] p-4 dark:bg-surface-dark-card"
        >
          <Skeleton className="mt-8 aspect-[16/10] w-full rounded-2xl bg-white/10" />
          <div className="mt-4 space-y-3">
            <Skeleton className="h-5 w-4/5 bg-white/10" />
            <Skeleton className="h-4 w-24 bg-white/10" />
            <Skeleton className="h-3 w-full bg-white/10" />
            <Skeleton className="h-1.5 w-full rounded-full bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  )
}

function TrendingSection({
  id,
  title,
  description,
  viewAllHref,
  loading,
  error,
  products,
  onRetry,
}: {
  id: string
  title: string
  description: string
  viewAllHref: string
  loading: boolean
  error: string | null
  products: HomepageProduct[]
  onRetry: () => void
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const maxSales = Math.max(
    0,
    ...products.map((product) => product.totalSales ?? 0)
  )

  const scrollByCard = (direction: number) => {
    scrollRef.current?.scrollBy({ left: direction * 316, behavior: "smooth" })
  }

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="section-y relative overflow-hidden"
    >
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl bg-surface-dark px-5 py-10 text-white shadow-[0_30px_70px_-40px_rgba(20,18,43,0.8)] dark:bg-linear-to-br dark:from-surface-dark-panel dark:to-surface-dark-raised dark:ring-1 dark:ring-white/10 sm:px-8 sm:py-12 lg:px-12">
          <TrendingHeader
            id={id}
            title={title}
            description={description}
            viewAllHref={viewAllHref}
            onScroll={scrollByCard}
          />

          {loading ? (
            <TrendingSkeleton />
          ) : error ? (
            <div
              role="alert"
              className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-accent/25 bg-white/5 p-8 text-center"
            >
              <div className="flex size-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                <CircleAlert className="size-6" aria-hidden="true" />
              </div>
              <div>
                <p className="font-semibold text-white">
                  Could not load {title.toLowerCase()}
                </p>
                <p className="mt-1 text-sm text-white/70">{error}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRetry}
              >
                <RefreshCw data-icon="inline-start" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : products.length > 0 ? (
            <div
              ref={scrollRef}
              className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pt-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {products.map((product, index) => (
                <Reveal
                  key={product.id}
                  delay={Math.min(index, 5) * 0.06}
                  className="w-[300px] shrink-0 snap-start"
                >
                  <TrendingCard
                    product={product}
                    rank={index + 1}
                    maxSales={maxSales}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-white/15 bg-white/[0.04] px-6 py-14 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-highlight/15 text-highlight">
                <PackageSearch className="size-7" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-xl text-white">
                  No {title.toLowerCase()} yet
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-white/70">
                  Popular approved products will appear here once buyers start
                  purchasing them.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export function HomeProductSection({
  id,
  title,
  description,
  endpoint,
  viewAllHref,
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

  if (variant === "trending") {
    return (
      <TrendingSection
        id={id}
        title={title}
        description={description}
        viewAllHref={viewAllHref}
        loading={loading}
        error={error}
        products={visibleProducts}
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    )
  }

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="section-y relative overflow-hidden"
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
                  New approved products will appear here once creators publish
                  them.
                </p>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
