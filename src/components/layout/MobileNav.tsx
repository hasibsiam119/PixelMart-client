"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"

import { Logo } from "@/components/layout/Logo"
import { MobileProfile, NavbarAuth } from "@/components/layout/NavbarAuth"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { getMainNavItems, isActivePath } from "@/config/navigation"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

/**
 * Mobile navigation drawer (screens below `md`). Shows the same links and
 * account actions as the desktop navbar, stacked inside a shadcn Sheet.
 */
export function MobileNav() {
  const pathname = usePathname()
  const { data: session } = authClient.useSession()
  const [open, setOpen] = useState(false)
  const [syncedPathname, setSyncedPathname] = useState(pathname)

  // Close the drawer whenever the route changes (also covers back/forward).
  // Adjusting state during render avoids an extra effect-triggered paint.
  if (pathname !== syncedPathname) {
    setSyncedPathname(pathname)
    setOpen(false)
  }

  // Sellers and admins don't need the "Become a Seller" link.
  const role = (session?.user as unknown as { role?: string } | undefined)?.role
  const navItems = getMainNavItems(role)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open navigation menu"
            className="md:hidden"
          />
        }
      >
        <Menu className="size-5" />
      </SheetTrigger>

      <SheetContent side="right">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="sr-only">Site navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Browse PixelMart, become a seller, log in or create an account.
          </SheetDescription>
          <Logo className="w-fit" />

          {/* Account block at the top when logged in */}
          <MobileProfile />
        </SheetHeader>

        <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto">
          <ul className="flex flex-col gap-1 px-4 py-4">
            {navItems.map((item) => {
              const active = isActivePath(pathname, item.href)

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-4 py-3 font-heading text-lg font-semibold tracking-tight transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      active
                        ? "bg-primary/10 text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {item.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full bg-primary"
                      />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <SheetFooter className="border-t border-border">
          <NavbarAuth layout="stack" onNavigate={() => setOpen(false)} />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
