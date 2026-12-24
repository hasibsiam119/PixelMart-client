"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { LayoutDashboard, LogOut, UserRound } from "lucide-react"
import { toast } from "sonner"

import {
  resolveDashboardRole,
  roleBadgeClasses,
  roleLabels,
} from "@/components/dashboard/navConfig"
import { ThemeToggleButton } from "@/components/shared/ThemeToggle"
import { UserMenu } from "@/components/shared/UserMenu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type SessionUser = {
  name?: string | null
  email?: string | null
  image?: string | null
  role?: string
}

type NavbarAuthProps = {
  /** "row" for the desktop navbar, "stack" for the mobile sheet actions. */
  layout?: "row" | "stack"
  /** Called when an action navigates or changes state (e.g. closes the sheet). */
  onNavigate?: () => void
}

/** Placeholder matching the UserMenu trigger size so the navbar never jumps. */
function UserMenuSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading account"
      className="flex h-10 items-center gap-2 p-1 sm:pr-2"
    >
      <Skeleton className="size-8 shrink-0 rounded-full" />
      <Skeleton className="hidden h-4 w-16 sm:block" />
      <Skeleton className="hidden size-4 rounded-full sm:block" />
    </div>
  )
}

/** Guest buttons: inline on desktop, stacked in the mobile drawer. */
function GuestActions({
  stacked = false,
  onNavigate,
}: {
  stacked?: boolean
  onNavigate?: () => void
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2",
        stacked && "flex-col items-stretch gap-3"
      )}
    >
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size={stacked ? "lg" : "default"}
          className={stacked ? "flex-1" : undefined}
          render={<Link href="/login" />}
          nativeButton={false}
          onClick={onNavigate}
        >
          Login
        </Button>
        <ThemeToggleButton size={stacked ? "icon-lg" : "icon"} />
      </div>
      <Button
        size={stacked ? "lg" : "default"}
        render={<Link href="/register" />}
        nativeButton={false}
        onClick={onNavigate}
      >
        Register
      </Button>
    </div>
  )
}

/**
 * Right-hand side of the public navbar. Reads the session so logged-in users
 * see the shared UserMenu dropdown and guests see Login + Register.
 */
export function NavbarAuth({ layout = "row", onNavigate }: NavbarAuthProps) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user as unknown as SessionUser | undefined
  const isStacked = layout === "stack"

  // Never flash guest buttons while the session is still loading.
  if (isPending) {
    if (isStacked) {
      return (
        <div aria-hidden="true" className="flex flex-col gap-3">
          <Skeleton className="h-11 w-full rounded-full" />
          <Skeleton className="h-11 w-full rounded-full" />
        </div>
      )
    }
    return <UserMenuSkeleton />
  }

  // ---- Guest state ----
  if (!session) {
    return <GuestActions stacked={isStacked} onNavigate={onNavigate} />
  }

  // ---- Authenticated state (desktop): shared dropdown ----
  if (!isStacked) {
    return <UserMenu />
  }

  // ---- Authenticated state (mobile drawer): stacked action buttons ----
  const role = resolveDashboardRole(user?.role)

  const handleLogout = async () => {
    try {
      await authClient.signOut()
      toast.success("Logged out successfully")
      onNavigate?.()
      router.push("/login")
      router.refresh()
    } catch {
      toast.error("Could not log out. Please try again.")
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        size="lg"
        render={<Link href={`/dashboard/${role}`} />}
        nativeButton={false}
        onClick={onNavigate}
      >
        <LayoutDashboard data-icon="inline-start" aria-hidden="true" />
        Dashboard
      </Button>
      <Button
        variant="outline"
        size="lg"
        render={<Link href={`/dashboard/${role}/profile`} />}
        nativeButton={false}
        onClick={onNavigate}
      >
        <UserRound data-icon="inline-start" aria-hidden="true" />
        Profile
      </Button>
      <Button variant="destructive" size="lg" onClick={handleLogout}>
        <LogOut data-icon="inline-start" aria-hidden="true" />
        Logout
      </Button>
    </div>
  )
}

/** Compact account block shown at the top of the mobile drawer. */
export function MobileProfile() {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user as unknown as SessionUser | undefined

  if (isPending) {
    return (
      <div
        aria-hidden="true"
        className="mt-3 flex items-center gap-3 rounded-2xl border border-border bg-muted/40 p-3"
      >
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-3 w-36" />
        </div>
      </div>
    )
  }

  if (!session) return null

  const role = resolveDashboardRole(user?.role)
  const userName = user?.name?.trim() || "PixelMart user"
  const initial = userName.charAt(0).toUpperCase() || "P"

  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl border border-border bg-muted/40 p-3">
      <Avatar className="size-10">
        {user?.image ? (
          <AvatarImage src={user.image} alt={userName} />
        ) : null}
        <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
          {initial}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-foreground">
          {userName}
        </p>
        {user?.email ? (
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        ) : null}
      </div>

      <span
        className={cn(
          "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
          roleBadgeClasses[role]
        )}
      >
        {roleLabels[role]}
      </span>
    </div>
  )
}
