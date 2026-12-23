"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Archive, ArrowLeft, CircleAlert } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { ProductForm } from "@/components/seller/ProductForm"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { apiFetch } from "@/lib/api"
import type { Product } from "@/types/product"

export default function SellerEditProductPage() {
  const params = useParams<{ id: string }>()
  const id = String(params?.id ?? "")

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!id) return

    let cancelled = false

    apiFetch<{ data: Product }>(`/seller/products/${id}`)
      .then((result) => {
        if (cancelled) return
        setProduct(result.data)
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
  }, [id, reloadKey])

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }

  const isLoading = loading && Boolean(id)
  const displayError = id ? error : "Product not found"

  const backButton = (
    <Button
      variant="outline"
      render={<Link href="/dashboard/seller/products" />}
      nativeButton={false}
    >
      <ArrowLeft aria-hidden="true" />
      Back to My Products
    </Button>
  )

  return (
    <>
      <PageHeader
        title="Edit Product"
        description="Update your listing details, files and pricing."
        action={backButton}
      />

      {isLoading ? (
        <div
          className="max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
          aria-busy="true"
          aria-label="Loading product"
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-24 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-40 w-full" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
            <Skeleton className="h-11 w-44 rounded-full" />
          </div>
        </div>
      ) : displayError ? (
        <div
          role="alert"
          className="max-w-3xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm"
        >
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert className="size-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-heading text-xl font-semibold">
            Could not load this product
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{displayError}</p>
          {id ? (
            <Button type="button" className="mt-5" onClick={handleRetry}>
              Retry
            </Button>
          ) : null}
        </div>
      ) : product?.status === "archived" ? (
        <div className="max-w-3xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <Archive className="size-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-heading text-xl font-semibold">
            This product is archived
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Archived products cannot be edited. It is no longer shown as an
            active listing in your store.
          </p>
          <Button
            className="mt-5"
            render={<Link href="/dashboard/seller/products" />}
            nativeButton={false}
          >
            Back to My Products
          </Button>
        </div>
      ) : product ? (
        <ProductForm mode="edit" initial={product} />
      ) : (
        <div
          role="alert"
          className="max-w-3xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm"
        >
          <h2 className="font-heading text-xl font-semibold">
            Product not found
          </h2>
          <Button
            className="mt-5"
            render={<Link href="/dashboard/seller/products" />}
            nativeButton={false}
          >
            Back to My Products
          </Button>
        </div>
      )}
    </>
  )
}
