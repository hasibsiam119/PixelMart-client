"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"
import { House, Menu } from "lucide-react"

import {
  getActiveNavHref,
  roleBadgeClasses,
  roleLabels,
  type DashboardRole,
  type NavItem,
} from "@/components/dashboard/navConfig"
import { Logo } from "@/components/layout/Logo"
import { UserMenu } from "@/components/shared/UserMenu"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

type SidebarContentProps = {
  role: DashboardRole
  navItems: NavItem[]
  activeHref: string | null
  /** Called after a nav link is clicked (used to close the mobile sheet). */
  onNavigate?: () => void
}

/** Shared sidebar body: used on desktop and inside the mobile Sheet. */
function SidebarContent({
  role,
  navItems,
  activeHref,
  onNavigate,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center border-b border-border px-5">
        <Logo />
      </div>

      {/* Navigation links */}
      <nav
        aria-label={`${roleLabels[role]} dashboard navigation`}
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeHref === item.href

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-primary/5 hover:text-foreground"
                  )}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Role badge at the bottom */}
      <div className="border-t border-border p-4">
        <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-3 py-2.5">
          <span className="text-xs font-medium text-muted-foreground">
            Current role
          </span>
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
              roleBadgeClasses[role]
            )}
          >
            {roleLabels[role]}
          </span>
        </div>
      </div>
    </div>
  )
}

type DashboardShellProps = {
  role: DashboardRole
  navItems: NavItem[]
  children: ReactNode
}

/**
 * Layout shared by all three dashboards: fixed sidebar, sticky topbar and
 * a scrollable content area.
 */
export function DashboardShell({
  role,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname()
  const prefersReducedMotion = useReducedMotion()

  const [sheetOpen, setSheetOpen] = useState(false)
  const [syncedPathname, setSyncedPathname] = useState(pathname)

  // Close the mobile menu whenever the route changes (back/forward included).
  if (pathname !== syncedPathname) {
    setSyncedPathname(pathname)
    setSheetOpen(false)
  }

  const roleLabel = roleLabels[role]
  const overviewHref = navItems[0]?.href ?? `/dashboard/${role}`
  const activeHref = getActiveNavHref(pathname, navItems, overviewHref)
  const pageTitle =
    navItems.find((item) => item.href === activeHref)?.label ?? roleLabel

  return (
    <div className="min-h-svh bg-background">
      {/* Fixed desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border bg-card lg:flex">
        <SidebarContent
          role={role}
          navItems={navItems}
          activeHref={activeHref}
        />
      </aside>

      {/* Main column, pushed right of the sidebar on desktop */}
      <div className="flex min-h-svh flex-col lg:pl-64">
        {/* Sticky topbar */}
        <header className="sticky top-0 z-30 border-b border-border bg-card/80 backdrop-blur-md">
          <div className="flex h-16 items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
            {/* Mobile menu button + Sheet */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Open dashboard menu"
                    className="lg:hidden"
                  />
                }
              >
                <Menu className="size-5" aria-hidden="true" />
              </SheetTrigger>

              <SheetContent
                side="left"
                className="w-72 max-w-[85vw] bg-card p-0 sm:max-w-xs"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>{roleLabel} dashboard menu</SheetTitle>
                  <SheetDescription>
                    Navigate your {roleLabel.toLowerCase()} dashboard.
                  </SheetDescription>
                </SheetHeader>

                <SidebarContent
                  role={role}
                  navItems={navItems}
                  activeHref={activeHref}
                  onNavigate={() => setSheetOpen(false)}
                />
              </SheetContent>
            </Sheet>

            {/* Current page title */}
            <p className="min-w-0 flex-1 truncate font-heading text-base font-bold tracking-tight text-foreground sm:text-lg">
              {pageTitle}
            </p>

            {/* Back to public site */}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <House className="size-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Back to site</span>
              <span className="sr-only sm:hidden">Back to site</span>
            </Link>

            {/* Shared user profile dropdown (shows the "Home" item here) */}
            <UserMenu showHome />
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <motion.div
            key={pathname}
            initial={{
              opacity: prefersReducedMotion ? 1 : 0,
              y: prefersReducedMotion ? 0 : 8,
            }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mx-auto w-full max-w-6xl"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}
