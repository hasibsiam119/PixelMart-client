"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"
import {
  ChevronDown,
  House,
  LogOut,
  Menu,
  UserRound,
} from "lucide-react"
import { toast } from "sonner"

import {
  getActiveNavHref,
  roleBadgeClasses,
  roleLabels,
  type DashboardRole,
  type NavItem,
} from "@/components/dashboard/navConfig"
import { Logo } from "@/components/layout/Logo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type SessionUser = {
  name?: string | null
  email?: string | null
  image?: string | null
}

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
  const router = useRouter()
  const prefersReducedMotion = useReducedMotion()
  const { data: session } = authClient.useSession()

  const [sheetOpen, setSheetOpen] = useState(false)
  const [syncedPathname, setSyncedPathname] = useState(pathname)

  // Close the mobile menu whenever the route changes (back/forward included).
  if (pathname !== syncedPathname) {
    setSyncedPathname(pathname)
    setSheetOpen(false)
  }

  const user = session?.user as unknown as SessionUser | undefined
  const roleLabel = roleLabels[role]
  const overviewHref = navItems[0]?.href ?? `/dashboard/${role}`
  const activeHref = getActiveNavHref(pathname, navItems, overviewHref)
  const pageTitle =
    navItems.find((item) => item.href === activeHref)?.label ?? roleLabel

  const userName = user?.name?.trim() || "PixelMart user"
  const initials =
    userName
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "PM"

  const handleLogout = async () => {
    try {
      await authClient.signOut()
      toast.success("You have been logged out.")
      router.push("/login")
    } catch {
      toast.error("Could not log out. Please try again.")
    }
  }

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

            {/* User profile dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Open account menu"
                className="flex items-center gap-2 rounded-full p-1 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 sm:pr-2"
              >
                <Avatar className="size-8">
                  {user?.image ? (
                    <AvatarImage src={user.image} alt={userName} />
                  ) : null}
                  <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-28 truncate text-sm font-medium text-foreground md:inline">
                  {userName}
                </span>
                <ChevronDown
                  className="hidden size-4 text-muted-foreground md:block"
                  aria-hidden="true"
                />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-64">
                <div className="px-1.5 py-1.5">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {userName}
                  </p>
                  {user?.email ? (
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  ) : null}
                  <span
                    className={cn(
                      "mt-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      roleBadgeClasses[role]
                    )}
                  >
                    {roleLabel}
                  </span>
                </div>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  render={<Link href={`/dashboard/${role}/profile`} />}
                  className="cursor-pointer gap-2 py-1.5"
                >
                  <UserRound className="size-4" aria-hidden="true" />
                  Profile
                </DropdownMenuItem>

                <DropdownMenuItem
                  render={<Link href="/" />}
                  className="cursor-pointer gap-2 py-1.5"
                >
                  <House className="size-4" aria-hidden="true" />
                  Home
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  variant="destructive"
                  onClick={handleLogout}
                  className="cursor-pointer gap-2 py-1.5"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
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
