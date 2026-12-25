"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { LoaderCircle } from "lucide-react"

import { apiFetch } from "@/lib/api"

type SellerApplicationResponse = {
  data?: {
    status?: string
  }
}

/**
 * Extra guard for seller routes: the account must have an approved seller
 * application. Pending or rejected applicants (or a missing application) are
 * blocked even if the account role is stale.
 */
export function SellerApprovedGuard({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [approved, setApproved] = useState(false)

  useEffect(() => {
    let cancelled = false

    apiFetch<SellerApplicationResponse>("/seller-applications/me")
      .then((result) => {
        if (cancelled) return
        if (result.data?.status === "approved") {
          setApproved(true)
        } else {
          router.replace("/unauthorized")
        }
      })
      .catch(() => {
        if (!cancelled) router.replace("/unauthorized")
      })

    return () => {
      cancelled = true
    }
  }, [router])

  if (!approved) {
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
          <span>Checking your seller access...</span>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
