"use client"

import { CircleX, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"

/** Friendly error screen for any crash inside the dashboard routes. */
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent/15 text-accent-foreground">
          <CircleX className="size-7" aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-2xl">Something went wrong</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          We could not load this part of your dashboard. Please try again.
        </p>

        {error.digest ? (
          <p className="mt-2 text-xs text-muted-foreground">
            Error code: {error.digest}
          </p>
        ) : null}

        <Button onClick={reset} className="mt-6">
          <RefreshCw data-icon="inline-start" aria-hidden="true" />
          Try again
        </Button>
      </div>
    </div>
  )
}
