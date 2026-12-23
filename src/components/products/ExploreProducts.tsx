"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowUpDown,
  CircleAlert,
  PackageSearch,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"

import { Pagination } from "@/components/dashboard/Pagination"
import { ProductCard } from "@/components/products/ProductCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { publicFetch } from "@/lib/api"
import type {
  Category,
  PageResult,
  ProductListItem,
} from "@/types/product"

const PAGE_SIZE = 12

const SORT_OPTIONS = [
  { label: "Recently Added", value: "newest" },
  { label: "Best Selling", value: "popular" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
]

const RATING_OPTIONS = [
  { label: "Any rating", value: "all" },
  { label: "4 stars & up", value: "4" },
  { label: "3 stars & up", value: "3" },
  { label: "2 stars & up", value: "2" },
  { label: "1 star & up", value: "1" },
]

// Same list the backend accepts for the fileType filter.
const FILE_TYPE_OPTIONS = [
  "zip",
  "rar",
  "7z",
  "pdf",
  "epub",
  "psd",
  "ai",
  "fig",
  "sketch",
  "pptx",
  "xd",
]

function ProductGridSkeleton() {
  return (
    <div
      className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
      aria-busy="true"
      aria-label="Loading products"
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
            <div className="flex items-baseline justify-between gap-3 border-t border-border/70 pt-4">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-3 w-12" />
            </div>
            <Skeleton className="h-9 w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function ExploreProducts() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryString = searchParams.toString()

  const search = searchParams.get("search") ?? ""
  const category = searchParams.get("category") ?? ""
  const minPrice = searchParams.get("minPrice") ?? ""
  const maxPrice = searchParams.get("maxPrice") ?? ""
  const rating = searchParams.get("rating") ?? ""
  const fileType = searchParams.get("fileType") ?? ""
  const sort = searchParams.get("sort") || "newest"

  const [inputState, setInputState] = useState({
    key: queryString,
    search,
    minPrice,
    maxPrice,
  })

  // Keep the inputs in sync when the URL changes (search bar, clear filters).
  if (inputState.key !== queryString) {
    setInputState({
      key: queryString,
      search,
      minPrice,
      maxPrice,
    })
  }

  const searchInput = inputState.search
  const minPriceInput = inputState.minPrice
  const maxPriceInput = inputState.maxPrice
  const setSearchInput = (value: string) =>
    setInputState((prev) => ({ ...prev, search: value }))
  const setMinPriceInput = (value: string) =>
    setInputState((prev) => ({ ...prev, minPrice: value }))
  const setMaxPriceInput = (value: string) =>
    setInputState((prev) => ({ ...prev, maxPrice: value }))

  const [categories, setCategories] = useState<Category[]>([])
  const [reloadKey, setReloadKey] = useState(0)

  const queryKey = `${queryString}|${reloadKey}`
  const [resultState, setResultState] = useState<{
    key: string
    result: PageResult<ProductListItem>
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasCurrentResult = resultState?.key === queryKey
  const result = hasCurrentResult ? resultState.result : null
  const error = errorState?.key === queryKey ? errorState.message : null
  const loading = !hasCurrentResult && error === null

  useEffect(() => {
    let cancelled = false

    publicFetch<{ data: Category[] }>("/categories")
      .then((res) => {
        if (!cancelled) setCategories(res.data ?? [])
      })
      .catch(() => {
        // Filters still work without the category list.
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const source = new URLSearchParams(queryString)
    const params = new URLSearchParams()

    for (const key of [
      "search",
      "category",
      "minPrice",
      "maxPrice",
      "rating",
      "fileType",
      "sort",
      "page",
    ]) {
      const value = source.get(key)
      if (value) params.set(key, value)
    }
    params.set("limit", String(PAGE_SIZE))

    publicFetch<PageResult<ProductListItem>>(`/products?${params.toString()}`)
      .then((res) => {
        if (cancelled) return
        setResultState({ key: queryKey, result: res })
        setErrorState(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorState({
          key: queryKey,
          message: err instanceof Error ? err.message : "Something went wrong",
        })
      })

    return () => {
      cancelled = true
    }
  }, [queryString, queryKey])

  const updateParams = (
    changes: Record<string, string>,
    resetPage = true
  ) => {
    const next = new URLSearchParams(searchParams.toString())

    Object.entries(changes).forEach(([key, value]) => {
      const clean = value.trim()
      if (clean) next.set(key, clean)
      else next.delete(key)
    })

    if (resetPage) next.delete("page")

    const nextQuery = next.toString()
    router.push(nextQuery ? `/explore?${nextQuery}` : "/explore", {
      scroll: false,
    })
  }

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateParams({ search: searchInput })
  }

  const handlePriceSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateParams({ minPrice: minPriceInput, maxPrice: maxPriceInput })
  }

  const handleClearFilters = () => {
    router.push("/explore", { scroll: false })
  }

  const hasActiveFilters = Boolean(
    search ||
      category ||
      minPrice ||
      maxPrice ||
      rating ||
      fileType ||
      sort !== "newest"
  )

  const categoryItems = [
    { label: "All categories", value: "all" },
    ...categories.map((item) => ({
      label: item.name,
      value: item.slug || item.id,
    })),
  ]

  const ratingItems = RATING_OPTIONS
  const fileTypeItems = [
    { label: "All file types", value: "all" },
    ...FILE_TYPE_OPTIONS.map((item) => ({
      label: item.toUpperCase(),
      value: item,
    })),
  ]

  const categoryLabel =
    categoryItems.find((item) => item.value === category)?.label ?? category
  const sortLabel =
    SORT_OPTIONS.find((option) => option.value === sort)?.label ?? sort

  const activeChips: { key: string; label: string; onRemove: () => void }[] = []
  if (search) {
    activeChips.push({
      key: "search",
      label: `Search: "${search}"`,
      onRemove: () => updateParams({ search: "" }),
    })
  }
  if (category) {
    activeChips.push({
      key: "category",
      label: categoryLabel,
      onRemove: () => updateParams({ category: "" }),
    })
  }
  if (minPrice || maxPrice) {
    const priceLabel =
      minPrice && maxPrice
        ? `$${minPrice} – $${maxPrice}`
        : minPrice
          ? `From $${minPrice}`
          : `Up to $${maxPrice}`
    activeChips.push({
      key: "price",
      label: priceLabel,
      onRemove: () => updateParams({ minPrice: "", maxPrice: "" }),
    })
  }
  if (rating) {
    activeChips.push({
      key: "rating",
      label: `${rating}+ stars`,
      onRemove: () => updateParams({ rating: "" }),
    })
  }
  if (fileType) {
    activeChips.push({
      key: "fileType",
      label: `${fileType.toUpperCase()} files`,
      onRemove: () => updateParams({ fileType: "" }),
    })
  }
  if (sort !== "newest") {
    activeChips.push({
      key: "sort",
      label: sortLabel,
      onRemove: () => updateParams({ sort: "" }),
    })
  }

  const showingStart =
    result && result.data.length > 0
      ? (result.page - 1) * result.limit + 1
      : 0
  const showingEnd =
    result && result.data.length > 0
      ? showingStart + result.data.length - 1
      : 0

  return (
    <div className="container pt-8 pb-16 sm:pt-10 md:pb-24">
      <h1 className="text-3xl sm:text-4xl">Explore Products</h1>

        <div className="mt-6 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="h-fit rounded-3xl border border-border bg-card p-5 shadow-sm lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <SlidersHorizontal className="size-4" aria-hidden="true" />
                </span>
                <h2 className="text-base leading-none">Filters</h2>
              </div>
              {hasActiveFilters ? (
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={handleClearFilters}
                  className="text-muted-foreground hover:text-primary"
                >
                  <X data-icon="inline-start" aria-hidden="true" />
                  Clear all
                </Button>
              ) : null}
            </div>

            <div className="mt-5 space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="filter-category">Category</Label>
                <Select
                  items={categoryItems}
                  value={category || "all"}
                  onValueChange={(value) =>
                    updateParams({
                      category:
                        String(value ?? "all") === "all" ? "" : String(value),
                    })
                  }
                >
                  <SelectTrigger
                    id="filter-category"
                    className="h-10 w-full px-3"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="filter-rating">Rating</Label>
                <Select
                  items={ratingItems}
                  value={rating || "all"}
                  onValueChange={(value) =>
                    updateParams({
                      rating:
                        String(value ?? "all") === "all" ? "" : String(value),
                    })
                  }
                >
                  <SelectTrigger
                    id="filter-rating"
                    className="h-10 w-full px-3"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ratingItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="filter-file-type">File type</Label>
                <Select
                  items={fileTypeItems}
                  value={fileType || "all"}
                  onValueChange={(value) =>
                    updateParams({
                      fileType:
                        String(value ?? "all") === "all" ? "" : String(value),
                    })
                  }
                >
                  <SelectTrigger
                    id="filter-file-type"
                    className="h-10 w-full px-3"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fileTypeItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <form
                onSubmit={handlePriceSubmit}
                className="space-y-2.5 border-t border-border pt-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">Price range</p>
                  <span className="text-xs text-muted-foreground">USD</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label
                      htmlFor="filter-min-price"
                      className="text-xs font-normal text-muted-foreground"
                    >
                      Min ($)
                    </Label>
                    <Input
                      id="filter-min-price"
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      placeholder="0"
                      value={minPriceInput}
                      onChange={(event) =>
                        setMinPriceInput(event.target.value)
                      }
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label
                      htmlFor="filter-max-price"
                      className="text-xs font-normal text-muted-foreground"
                    >
                      Max ($)
                    </Label>
                    <Input
                      id="filter-max-price"
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      placeholder="Any"
                      value={maxPriceInput}
                      onChange={(event) =>
                        setMaxPriceInput(event.target.value)
                      }
                      className="h-10"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  Apply price
                </Button>
              </form>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <form
                role="search"
                onSubmit={handleSearchSubmit}
                className="flex h-12 min-w-0 flex-1 items-center gap-1 rounded-full border border-border bg-card p-1.5 shadow-sm transition-all focus-within:border-primary/60 focus-within:ring-3 focus-within:ring-primary/15"
              >
                <Search
                  className="ml-2 size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search products, tags or descriptions..."
                  aria-label="Search products"
                  className="h-full min-w-0 flex-1 border-0 bg-transparent px-1 focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent"
                />
                <Button type="submit" size="sm" className="h-9 shrink-0 px-4">
                  Search
                </Button>
              </form>

              <Select
                items={SORT_OPTIONS}
                value={sort}
                onValueChange={(value) =>
                  updateParams({ sort: String(value ?? "newest") })
                }
              >
                <SelectTrigger
                  aria-label="Sort products"
                  className="h-12 w-full shrink-0 rounded-full border-border bg-card px-4 sm:w-56"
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

            {activeChips.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Active
                </span>
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary outline-none transition-colors hover:border-primary/40 hover:bg-primary/10 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="max-w-48 truncate">{chip.label}</span>
                    <X className="size-3" aria-hidden="true" />
                    <span className="sr-only">Remove filter</span>
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-4 text-sm text-muted-foreground">
              <p>
                {loading
                  ? "Loading products..."
                  : result
                    ? result.data.length > 0
                      ? `Showing ${showingStart}–${showingEnd} of ${result.total} ${result.total === 1 ? "product" : "products"}`
                      : `${result.total} ${result.total === 1 ? "product" : "products"} found`
                    : "Products"}
              </p>
              {result && !loading && result.totalPages > 1 ? (
                <p>
                  Page {result.page} of {result.totalPages}
                </p>
              ) : null}
            </div>

            <div className="mt-5">
              {loading ? (
                <ProductGridSkeleton />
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
                      Could not load products
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {error}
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
              ) : result && result.data.length > 0 ? (
                <>
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {result.data.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-card shadow-sm [&>div]:border-t-0">
                    <Pagination
                      page={result.page}
                      totalPages={result.totalPages}
                      total={result.total}
                      onPageChange={(nextPage) =>
                        updateParams({ page: String(nextPage) }, false)
                      }
                    />
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center shadow-sm">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <PackageSearch className="size-7" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-xl">No products found</h2>
                    <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                      Try adjusting your search or filters to find something
                      else.
                    </p>
                  </div>
                  {hasActiveFilters ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleClearFilters}
                    >
                      Clear filters
                    </Button>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
  )
}
