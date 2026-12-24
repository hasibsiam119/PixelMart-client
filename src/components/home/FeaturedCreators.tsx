"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CircleAlert,
  Package,
  RefreshCw,
  Users,
} from "lucide-react"

import { Reveal } from "@/components/shared/Reveal"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { publicFetch } from "@/lib/api"
import { cn } from "@/lib/utils"

type FeaturedCreator = {
  id: string
  image: string | null
  name: string
  publishedProductCount: number
}

const BANNER_GRADIENTS = [
  "bg-linear-to-br from-primary via-primary/80 to-accent",
  "bg-linear-to-br from-accent via-accent/75 to-highlight",
  "bg-linear-to-br from-primary via-accent/70 to-highlight",
  "bg-linear-to-br from-highlight via-highlight/70 to-accent",
] as const

function bannerClass(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  }
  return BANNER_GRADIENTS[hash % BANNER_GRADIENTS.length]
}

function CreatorCard({ creator }: { creator: FeaturedCreator }) {
  const displayName = creator.name?.trim() || "PixelMart creator"
  const initial = displayName.charAt(0).toUpperCase() || "P"
  const count = creator.publishedProductCount ?? 0

  return (
    <Link
      href={`/sellers/${encodeURIComponent(creator.id)}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 outline-none hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_20px_45px_-25px_rgba(20,18,43,0.35)] focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div
        aria-hidden="true"
        className={cn("h-20 w-full", bannerClass(creator.id))}
      />

      <div className="flex flex-1 flex-col px-5 pb-5">
        <Avatar className="-mt-10 size-20 shrink-0 shadow-sm ring-4 ring-card">
          {creator.image ? (
            <AvatarImage src={creator.image} alt={displayName} />
          ) : null}
          <AvatarFallback className="bg-primary/10 text-2xl font-bold text-primary">
            {initial}
          </AvatarFallback>
        </Avatar>

        <h3
          className="mt-4 line-clamp-1 text-lg font-semibold transition-colors duration-200 group-hover:text-primary"
          title={displayName}
        >
          {displayName}
        </h3>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
          <Package
            className="size-4 shrink-0 text-primary/75"
            aria-hidden="true"
          />
          {count} published {count === 1 ? "product" : "products"}
        </p>

        <span
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className:
              "mt-5 w-full group-hover:border-primary/40 group-hover:text-primary",
          })}
        >
          Visit Store
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  )
}

function CreatorsSkeleton() {
  return (
    <div
      className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6"
      aria-busy="true"
      aria-label="Loading featured creators"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
        >
          <Skeleton className="h-20 w-full rounded-none" />
          <div className="px-5 pb-5">
            <Skeleton className="-mt-10 size-20 rounded-full ring-4 ring-card" />
            <Skeleton className="mt-4 h-5 w-36" />
            <Skeleton className="mt-2 h-4 w-40" />
            <Skeleton className="mt-5 h-9 w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function FeaturedCreators() {
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `featured-creators|${reloadKey}`

  const [dataState, setDataState] = useState<{
    key: string
    creators: FeaturedCreator[]
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasData = dataState?.key === requestKey
  const creators = hasData ? dataState.creators : []
  const error = errorState?.key === requestKey ? errorState.message : null
  const loading = !hasData && error === null

  useEffect(() => {
    let cancelled = false

    publicFetch<{ data: FeaturedCreator[] }>("/homepage/featured-creators")
      .then((response) => {
        if (cancelled) return
        setDataState({ key: requestKey, creators: response.data ?? [] })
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
      aria-labelledby="featured-creators-heading"
      className="section-y relative overflow-hidden"
    >
      <div className="container">
        <Reveal>
          <div className="max-w-2xl">
            <h2 id="featured-creators-heading">Featured Creators</h2>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              Meet the creators publishing standout digital products on
              PixelMart.
            </p>
          </div>
        </Reveal>

        {loading ? (
          <Reveal className="mt-10" delay={0.05}>
            <CreatorsSkeleton />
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
                  Could not load featured creators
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
        ) : creators.length > 0 ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {creators.map((creator, index) => (
              <Reveal
                key={creator.id}
                delay={Math.min(index, 5) * 0.07}
                className="h-full"
              >
                <CreatorCard creator={creator} />
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal className="mt-10" delay={0.05}>
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center shadow-sm">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Users className="size-7" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-xl">No featured creators yet</h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                  Creators with approved products will be featured here.
                </p>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
