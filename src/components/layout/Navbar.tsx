"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "motion/react"

import { CartNavLink } from "@/components/layout/CartNavLink"
import { Logo } from "@/components/layout/Logo"
import { MobileNav } from "@/components/layout/MobileNav"
import { NavbarAuth } from "@/components/layout/NavbarAuth"
import { getMainNavItems, isActivePath } from "@/config/navigation"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

export function Navbar() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const { data: session } = authClient.useSession()

  // Sellers and admins don't need the "Become a Seller" link.
  const role = (session?.user as unknown as { role?: string } | undefined)?.role
  const navItems = getMainNavItems(role)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl transition-shadow duration-300 supports-backdrop-filter:bg-background/75",
        scrolled && "shadow-[0_12px_32px_-20px_rgba(20,18,43,0.35)]"
      )}
    >
      <div className="container flex h-18 items-center justify-between gap-3">
        <Logo />

        {/* Desktop navigation (md and up) */}
        <nav aria-label="Main navigation" className="hidden md:block">
          <ul className="flex items-center gap-0.5 lg:gap-1">
            {navItems.map((item) => {
              const active = isActivePath(pathname, item.href)

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex items-center rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:px-4",
                      active
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="navbar-active-link"
                        aria-hidden="true"
                        className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary lg:inset-x-4"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                      />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Cart, account actions and mobile menu */}
        <div className="flex items-center gap-1 sm:gap-2">
          <div className="hidden md:flex">
            <NavbarAuth />
          </div>
          <CartNavLink />
          {/* Hamburger + drawer (below md) */}
          <MobileNav />
        </div>
      </div>
    </header>
  )
}
