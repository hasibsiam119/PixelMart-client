"use client"

import { useEffect, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { LoaderCircle } from "lucide-react"

import type { DashboardRole } from "@/components/dashboard/navConfig"
import { authClient } from "@/lib/auth-client"

type ProtectedRouteProps = {
  /** Roles allowed to see the wrapped dashboard. */
  allowedRoles: DashboardRole[]
  children: ReactNode
}

type SessionUser = {
  role?: string
  status?: string
}

/**
 * Client-side guard for dashboard pages.
 * This is only for UX — real security lives on the Express backend.
 */
export function ProtectedRoute({
  allowedRoles,
  children,
}: ProtectedRouteProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()

  const user = session?.user as unknown as SessionUser | undefined
  const role = (user?.role ?? "buyer") as DashboardRole
  const isBlocked = user?.status === "blocked"
  const isAllowed = Boolean(session) && !isBlocked && allowedRoles.includes(role)

  useEffect(() => {
    // Never redirect while the session is still loading.
    if (isPending) return

    if (!session) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`)
      return
    }

    if (isBlocked) {
      router.replace("/unauthorized?reason=blocked")
      return
    }

    if (!isAllowed) {
      router.replace("/unauthorized")
    }
  }, [isPending, session, isBlocked, isAllowed, pathname, router])

  // Show a full-page spinner while checking the session or redirecting.
  if (isPending || !isAllowed) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background px-4">
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center gap-3 text-sm text-muted-foreground"
        >
          <LoaderCircle
            className="size-8 animate-spin text-primary"
            aria-hidden="true"
          />
          <span>
            {isPending ? "Checking your session..." : "Checking your access..."}
          </span>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
