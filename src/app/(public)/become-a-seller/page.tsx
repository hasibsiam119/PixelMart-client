"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { LoaderCircle } from "lucide-react"

import { authClient } from "@/lib/auth-client"

// Smart redirect: sends each visitor to the right "Become a Seller" place.
export default function BecomeASellerPage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  useEffect(() => {
    // Wait while the session is loading.
    if (isPending) return

    if (!session) {
      router.replace("/login?callbackUrl=/become-a-seller")
      return
    }

    const role =
      (session.user as unknown as { role?: string }).role ?? "buyer"

    // Buyer starts here; seller and admin go to their own dashboards.
    if (role === "seller") {
      router.replace("/dashboard/seller")
    } else if (role === "admin") {
      router.replace("/dashboard/admin")
    } else {
      router.replace("/dashboard/buyer/become-a-seller")
    }
  }, [isPending, session, router])

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-3 text-sm text-muted-foreground"
      >
        <LoaderCircle
          className="size-8 animate-spin text-primary"
          aria-hidden="true"
        />
        <span>Redirecting...</span>
      </div>
    </div>
  )
}
