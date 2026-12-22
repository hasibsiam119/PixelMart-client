"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { LoaderCircle } from "lucide-react"

import { authClient } from "@/lib/auth-client"

/** Sends each signed-in user to their role dashboard (or to Login). */
export default function DashboardPage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  const role =
    (session?.user as unknown as { role?: string } | undefined)?.role ||
    "buyer"

  useEffect(() => {
    if (isPending) return

    if (!session) {
      router.replace("/login")
      return
    }

    router.replace(`/dashboard/${role}`)
  }, [isPending, session, role, router])

  return (
    <main className="flex min-h-svh items-center justify-center bg-background">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-3 text-sm text-muted-foreground"
      >
        <LoaderCircle
          className="size-8 animate-spin text-primary"
          aria-hidden="true"
        />
        <span>Loading your dashboard...</span>
      </div>
    </main>
  )
}
