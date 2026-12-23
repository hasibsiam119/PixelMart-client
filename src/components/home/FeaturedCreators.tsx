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
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { publicFetch } from "@/lib/api"

type FeaturedCreator = {
  id: string
  image: string | null
  name: string
  publishedProductCount: number
}

function getGridClass(count: number) {
  if (count === 1) {
    return "mx-auto grid max-w-sm grid-cols-1 gap-5 lg:gap-6"
  }
  if (count === 2 || count === 4) {
    return "mx-auto grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6"
  }
  return "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
}

function CreatorsSkeleton() {
  return (
    <div
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
      aria-busy="true"
      aria-label="Loading featured creators"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
        >
          <Skeleton className="size-14 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3.5 w-32" />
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
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 id="featured-creators-heading">Featured Creators</h2>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            Meet the creators publishing standout digital products on PixelMart.
          </p>
        </Reveal>

        <Reveal className="mt-12 lg:mt-14" delay={0.05}>
          {loading ? (
            <CreatorsSkeleton />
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
          ) : creators.length > 0 ? (
            <div className={getGridClass(creators.length)}>
              {creators.map((creator) => {
                const displayName = creator.name?.trim() || "PixelMart creator"
                const initial = displayName.charAt(0).toUpperCase() || "P"
                const count = creator.publishedProductCount ?? 0

                return (
                  <Link
                    key={creator.id}
                    href={`/sellers/${encodeURIComponent(creator.id)}`}
                    className="group flex h-full items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 outline-none hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_rgba(20,18,43,0.35)] focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:hover:-translate-y-1"
                  >
                    <Avatar className="size-14 shrink-0 ring-4 ring-primary/5">
                      {creator.image ? (
                        <AvatarImage src={creator.image} alt={displayName} />
                      ) : null}
                      <AvatarFallback className="bg-primary/10 text-lg font-semibold text-primary">
                        {initial}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <h3
                        className="flex items-center gap-1.5 text-base leading-snug sm:text-lg"
                        title={displayName}
                      >
                        <span className="truncate transition-colors duration-200 group-hover:text-primary">
                          {displayName}
                        </span>
                        <ArrowRight
                          className="size-4 shrink-0 text-muted-foreground transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-primary"
                          aria-hidden="true"
                        />
                      </h3>
                      <p className="mt-1 flex items-start gap-1.5 text-sm leading-snug text-muted-foreground">
                        <Package
                          className="mt-0.5 size-3.5 shrink-0 text-primary/70"
                          aria-hidden="true"
                        />
                        <span>
                          {count} published{" "}
                          {count === 1 ? "product" : "products"}
                        </span>
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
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
          )}
        </Reveal>
      </div>
    </section>
  )
}
