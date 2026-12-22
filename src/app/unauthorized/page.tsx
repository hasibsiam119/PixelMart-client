"use client"

import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { House, LayoutDashboard } from "lucide-react"

import { Logo } from "@/components/layout/Logo"
import { Button } from "@/components/ui/button"

function UnauthorizedContent() {
  const searchParams = useSearchParams()
  const isBlocked = searchParams.get("reason") === "blocked"

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
        <span className="inline-flex rounded-full bg-accent/15 px-3 py-1 font-heading text-xs font-bold tracking-widest text-foreground uppercase">
          Error 403
        </span>

        <h1 className="mt-5 text-3xl sm:text-4xl">
          {isBlocked
            ? "Your account has been blocked"
            : "You don't have access to this page"}
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          {isBlocked
            ? "Your account has been blocked by an administrator. If you think this is a mistake, please contact our support team."
            : "This area is only available to a different account role. Head back home or open your own dashboard instead."}
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button render={<Link href="/" />} nativeButton={false}>
            <House data-icon="inline-start" aria-hidden="true" />
            Go Home
          </Button>
          <Button
            variant="outline"
            render={<Link href="/dashboard" />}
            nativeButton={false}
          >
            <LayoutDashboard data-icon="inline-start" aria-hidden="true" />
            Go to my dashboard
          </Button>
        </div>
      </div>

      <Logo className="mt-8" />
    </main>
  )
}

/** Friendly 403 page shown when a user visits a role they cannot access. */
export default function UnauthorizedPage() {
  return (
    <Suspense fallback={null}>
      <UnauthorizedContent />
    </Suspense>
  )
}
