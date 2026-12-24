"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CircleAlert,
  ExternalLink,
  Package,
  RefreshCw,
  Store,
} from "lucide-react"

import { Reveal } from "@/components/shared/Reveal"
import { SellerProducts } from "@/components/seller/SellerProducts"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { publicFetch } from "@/lib/api"
import { formatDate } from "@/lib/format"

type PublicSeller = {
  id: string
  name: string
  storeName: string
  storeDescription: string
  productTypes: string[]
  portfolioUrl: string | null
  image: string | null
  bio: string
  memberSince: string | null
}

function isHttpUrl(value: string | null | undefined): value is string {
  if (!value) return false
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

/** Public seller profile reached from product pages. */
export function SellerProfile({ sellerId }: { sellerId: string }) {
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${sellerId}|${reloadKey}`
  const [sellerState, setSellerState] = useState<{
    key: string
    seller: PublicSeller
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)
  const [productTotal, setProductTotal] = useState<number | null>(null)

  const hasSeller = sellerState?.key === requestKey
  const seller = hasSeller ? sellerState.seller : null
  const error = errorState?.key === requestKey ? errorState.message : null
  const loading = !hasSeller && error === null

  useEffect(() => {
    let cancelled = false

    publicFetch<{ data: PublicSeller }>(
      `/sellers/${encodeURIComponent(sellerId)}`
    )
      .then((result) => {
        if (cancelled) return
        setSellerState({ key: requestKey, seller: result.data })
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
  }, [sellerId, requestKey])

  if (loading) {
    return (
      <section className="section-y">
        <div className="container">
          <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <Skeleton className="size-20 rounded-full" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-8 w-52" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (error || !seller) {
    const notFound = error === "Seller not found"

    return (
      <section className="section-y">
        <div className="container">
          <Reveal className="mx-auto max-w-md">
            <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <CircleAlert className="size-8" aria-hidden="true" />
              </div>
              <h1 className="mt-5 text-3xl">
                {notFound ? "Seller not found" : "Could not load seller"}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {notFound
                  ? "This seller profile is no longer available."
                  : (error ?? "Something went wrong. Please try again.")}
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                {!notFound ? (
                  <Button onClick={() => setReloadKey((key) => key + 1)}>
                    <RefreshCw data-icon="inline-start" aria-hidden="true" />
                    Try again
                  </Button>
                ) : null}
                <Button
                  variant={notFound ? "default" : "outline"}
                  render={<Link href="/explore" />}
                  nativeButton={false}
                >
                  Explore Products
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    )
  }

  const displayName = seller.storeName || seller.name || "PixelMart seller"
  const initial = displayName.charAt(0).toUpperCase() || "S"
  const description = seller.storeDescription || seller.bio
  const portfolio = isHttpUrl(seller.portfolioUrl) ? seller.portfolioUrl : null

  return (
    <section className="section-y">
      <div className="container">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Explore
        </Link>

        <Reveal className="mx-auto mt-6 max-w-3xl">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
              <Avatar className="size-20">
                {seller.image ? (
                  <AvatarImage src={seller.image} alt={displayName} />
                ) : null}
                <AvatarFallback className="bg-primary/10 text-2xl font-semibold text-primary">
                  {initial}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                  Verified creator
                </span>
                <h1 className="mt-3 text-3xl sm:text-4xl">{displayName}</h1>
                {seller.name && seller.name !== seller.storeName ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    by {seller.name}
                  </p>
                ) : null}
                {seller.memberSince ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                    <CalendarDays className="size-4" aria-hidden="true" />
                    Member since {formatDate(seller.memberSince)}
                  </p>
                ) : null}
              </div>
            </div>

            {description ? (
              <p className="mt-6 text-sm leading-relaxed whitespace-pre-line text-foreground/80 sm:text-base">
                {description}
              </p>
            ) : (
              <p className="mt-6 text-sm text-muted-foreground">
                This seller hasn&apos;t added a store description yet.
              </p>
            )}

            {seller.productTypes && seller.productTypes.length > 0 ? (
              <div className="mt-6">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Product types
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {seller.productTypes.map((type) => (
                    <Badge key={type} variant="secondary">
                      <Package aria-hidden="true" />
                      {type}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {productTotal !== 0 ? (
                <Button render={<a href="#products" />} nativeButton={false}>
                  <Store data-icon="inline-start" aria-hidden="true" />
                  Browse Products
                </Button>
              ) : null}
              {portfolio ? (
                <Button
                  variant="outline"
                  render={
                    <a
                      href={portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                  nativeButton={false}
                >
                  <ExternalLink data-icon="inline-start" aria-hidden="true" />
                  View Portfolio
                </Button>
              ) : null}
            </div>
          </div>
        </Reveal>

        <SellerProducts
          sellerId={sellerId}
          sellerName={displayName}
          onTotalChange={setProductTotal}
        />
      </div>
    </section>
  )
}
