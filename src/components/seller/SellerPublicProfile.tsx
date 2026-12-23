"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { CircleAlert, Package, Star, Store } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { apiFetch } from "@/lib/api"
import { formatPrice } from "@/lib/format"
import type { PageResult, Product } from "@/types/product"

/** Seller-only card showing the store name and approved products. */
export function SellerPublicProfile() {
  const [storeName, setStoreName] = useState("")
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    Promise.all([
      apiFetch<{ data: { status?: string; storeName?: string } }>(
        "/seller-applications/me"
      ),
      apiFetch<PageResult<Product>>(
        "/seller/products?status=approved&limit=12"
      ),
    ])
      .then(([applicationResult, productsResult]) => {
        if (cancelled) return
        setStoreName(applicationResult.data?.storeName ?? "")
        setProducts(productsResult.data ?? [])
        setError(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : "Something went wrong")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }

  return (
    <section className="max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="flex items-start gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Store className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="font-heading text-xl font-semibold">Public profile</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            This is how buyers see your store and approved products.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 space-y-5" aria-busy="true" aria-label="Loading public profile">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-48" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-border bg-card"
              >
                <Skeleton className="aspect-video w-full rounded-none" />
                <div className="space-y-2 p-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-16" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-6 text-center"
        >
          <CircleAlert className="size-5 text-destructive" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-foreground">
              Could not load your public profile
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetry}
          >
            Retry
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-6 rounded-xl bg-muted/50 p-4">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Store name
            </p>
            <p className="mt-1 font-heading text-xl font-semibold break-words text-foreground">
              {storeName || "—"}
            </p>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-foreground">
              Approved products
            </h3>

            {products.length === 0 ? (
              <div className="mt-3 flex flex-col items-center gap-2 rounded-xl border border-dashed border-border p-8 text-center">
                <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <Package className="size-5" aria-hidden="true" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Your approved products will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => {
                  const hasDiscount =
                    product.discountPrice !== null &&
                    product.discountPrice !== undefined &&
                    product.discountPrice < product.price

                  return (
                    <article
                      key={product.id}
                      className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm"
                    >
                      <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-muted">
                        {product.thumbnail ? (
                          <Image
                            src={product.thumbnail}
                            alt={product.name}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : null}
                      </div>

                      <div className="flex flex-1 flex-col gap-1 p-3">
                        <h4
                          className="line-clamp-2 text-sm leading-snug font-medium text-foreground"
                          title={product.name}
                        >
                          {product.name}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {product.categoryName || "Uncategorised"}
                        </p>

                        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                          <div className="min-w-0">
                            {hasDiscount && product.discountPrice !== null ? (
                              <div className="flex flex-wrap items-baseline gap-1.5">
                                <span className="text-sm font-semibold text-foreground">
                                  {formatPrice(product.discountPrice)}
                                </span>
                                <span className="text-xs text-muted-foreground line-through">
                                  {formatPrice(product.price)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-sm font-semibold text-foreground">
                                {formatPrice(product.price)}
                              </span>
                            )}
                          </div>

                          {product.ratingCount > 0 ? (
                            <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                              <Star
                                className="size-3.5 fill-amber-400 text-amber-400"
                                aria-hidden="true"
                              />
                              {Number(product.ratingAverage).toFixed(1)}
                            </span>
                          ) : (
                            <span className="shrink-0 text-xs text-muted-foreground">
                              No ratings
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}
