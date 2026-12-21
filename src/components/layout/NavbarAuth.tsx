"use client"

import Link from "next/link"
import { LayoutDashboard, LogOut } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type SessionUser = {
  name: string
  role: "buyer" | "seller" | "admin"
}

/**
 * TODO(auth): temporary guest session. Replace this constant with the real
 * authenticated user once auth is wired up — the markup below already handles
 * both the guest and the signed-in states.
 */
const user: SessionUser | null = null

type NavbarAuthProps = {
  /** "row" for the desktop navbar, "stack" for the mobile sheet. */
  layout?: "row" | "stack"
  /** Called when an action navigates or changes state (e.g. closes the sheet). */
  onNavigate?: () => void
}

/**
 * Right-hand side of the navbar: guest actions ("Login" + "Register") or,
 * once `user` exists, the authenticated actions ("Dashboard" + "Logout").
 */
export function NavbarAuth({ layout = "row", onNavigate }: NavbarAuthProps) {
  const isStacked = layout === "stack"
  const groupClassName = cn(
    "flex items-center gap-2",
    isStacked && "flex-col items-stretch gap-3"
  )

  // ---- Authenticated state (placeholder until auth lands) ----
  if (user) {
    // TODO(auth): choose the dashboard href from `user.role`.
    const handleLogout = () => {
      // TODO(auth): call the sign-out action and redirect to "/".
      onNavigate?.()
    }

    return (
      <div className={groupClassName}>
        <Button
          size={isStacked ? "lg" : "default"}
          render={<Link href="/dashboard" />}
          nativeButton={false}
          onClick={onNavigate}
        >
          <LayoutDashboard data-icon="inline-start" />
          Dashboard
        </Button>
        <Button
          variant="outline"
          size={isStacked ? "lg" : "default"}
          onClick={handleLogout}
        >
          <LogOut data-icon="inline-start" />
          Logout
        </Button>
      </div>
    )
  }

  // ---- Guest state ----
  return (
    <div className={groupClassName}>
      <Button
        variant="outline"
        size={isStacked ? "lg" : "default"}
        render={<Link href="/login" />}
        nativeButton={false}
        onClick={onNavigate}
      >
        Login
      </Button>
      <Button
        size={isStacked ? "lg" : "default"}
        render={<Link href="/register" />}
        nativeButton={false}
        onClick={onNavigate}
      >
        Register
      </Button>
    </div>
  )
}
