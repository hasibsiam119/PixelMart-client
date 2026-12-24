"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  ArrowUpDown,
  CircleAlert,
  PackageSearch,
  RefreshCw,
} from "lucide-react"

import { Pagination } from "@/components/dashboard/Pagination"
import { ProductCard } from "@/components/products/ProductCard"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { useSellerProducts } from "@/components/seller/useSellerProducts"

const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Most Popular", value: "popular" },
]

function SellerProductsSkeleton() {
  return (
    <div
      className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
      aria-busy="true"
      aria-label="Loading seller products"
    >
      {Array.from({ length: 6 }).map((_, index) => (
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

export function SellerProducts({
  sellerId,
  sellerName,
  onTotalChange,
}: {
  sellerId: string
  sellerName: string
  onTotalChange?: (total: number) => void
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const sectionRef = useRef<HTMLElement>(null)

  const rawSort = searchParams.get("sort") ?? "newest"
  const sort = SORT_OPTIONS.some((option) => option.value === rawSort)
    ? rawSort
    : "newest"
  const rawPage = Number(searchParams.get("page") ?? "1")
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1

  const { result, loading, error, reload } = useSellerProducts(
    sellerId,
    sort,
    page,
    onTotalChange
  )

  const updateParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString())
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    const query = next.toString()
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  const scrollToSection = () => {
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  // If the URL points past the last page, jump back to the last valid page.
  useEffect(() => {
    if (result && result.totalPages > 0 && page > result.totalPages) {
      const next = new URLSearchParams(searchParams.toString())
      next.set("page", String(result.totalPages))
      router.replace(`${pathname}?${next.toString()}`, { scroll: false })
    }
  }, [result, page, searchParams, pathname, router])

  const handlePageChange = (nextPage: number) => {
    updateParams({ page: String(nextPage) })
    scrollToSection()
  }

  return (
    <section
      id="products"
      ref={sectionRef}
      aria-labelledby="seller-products-heading"
      className="mt-12 scroll-mt-24"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2
          id="seller-products-heading"
          className="text-2xl sm:text-3xl"
        >
          Products by {sellerName}
          {result ? (
            <span className="ml-2 font-sans text-base font-medium text-muted-foreground">
              ({result.total} {result.total === 1 ? "product" : "products"})
            </span>
          ) : null}
        </h2>

        <Select
          items={SORT_OPTIONS}
          value={sort}
          onValueChange={(value) => {
            updateParams({ sort: String(value ?? "newest"), page: "1" })
            scrollToSection()
          }}
        >
          <SelectTrigger
            aria-label="Sort products"
            className="h-11 w-full rounded-full border-border bg-card px-4 sm:w-56"
          >
            <ArrowUpDown
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6">
        {loading ||
        (result &&
          result.total > 0 &&
          result.data.length === 0 &&
          page > result.totalPages) ? (
          <SellerProductsSkeleton />
        ) : error ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center"
          >
            <div className="flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <CircleAlert className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Could not load products
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{error}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={reload}
            >
              <RefreshCw data-icon="inline-start" aria-hidden="true" />
              Retry
            </Button>
          </div>
        ) : result && result.data.length > 0 ? (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {result.data.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-card shadow-sm [&>div]:border-t-0">
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                total={result.total}
                onPageChange={handlePageChange}
                disabled={loading}
              />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center shadow-sm">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <PackageSearch className="size-7" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-xl">No products yet</h3>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                This creator has not published any products yet.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/explore" />}
              nativeButton={false}
            >
              Explore Products
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
