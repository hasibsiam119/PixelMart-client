import type { LucideIcon } from "lucide-react"
import {
  CirclePlus,
  CreditCard,
  Download,
  LayoutDashboard,
  Package,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Tags,
  TrendingUp,
  UserCheck,
  UserRound,
  Users,
  Wallet,
} from "lucide-react"

export type DashboardRole = "buyer" | "seller" | "admin"

export type NavItem = {
  label: string
  href: string
  icon: LucideIcon
}

// Sidebar links for each dashboard role.
export const buyerNav: NavItem[] = [
  { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
  { label: "My Purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
  { label: "Downloads", href: "/dashboard/buyer/downloads", icon: Download },
  { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: Star },
  { label: "Become a Seller", href: "/dashboard/buyer/become-a-seller", icon: Store },
  { label: "Profile", href: "/dashboard/buyer/profile", icon: UserRound },
]

export const sellerNav: NavItem[] = [
  { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
  { label: "My Products", href: "/dashboard/seller/products", icon: Package },
  { label: "Add Product", href: "/dashboard/seller/products/add", icon: CirclePlus },
  { label: "Sales", href: "/dashboard/seller/sales", icon: TrendingUp },
  { label: "Earnings", href: "/dashboard/seller/earnings", icon: Wallet },
  { label: "Reviews", href: "/dashboard/seller/reviews", icon: Star },
  { label: "Profile", href: "/dashboard/seller/profile", icon: UserRound },
]

export const adminNav: NavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Users", href: "/dashboard/admin/users", icon: Users },
  { label: "Seller Applications", href: "/dashboard/admin/sellers", icon: UserCheck },
  { label: "Products", href: "/dashboard/admin/products", icon: Package },
  { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
  { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingCart },
  { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
  { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
]

export const roleLabels: Record<DashboardRole, string> = {
  buyer: "Buyer",
  seller: "Seller",
  admin: "Admin",
}

// Role badge colors: buyer violet, seller coral, admin ink.
export const roleBadgeClasses: Record<DashboardRole, string> = {
  buyer: "bg-primary text-primary-foreground",
  seller: "bg-accent text-accent-foreground",
  admin: "bg-foreground text-background",
}

/** Fall back to "buyer" when the role is missing or unknown. */
export function resolveDashboardRole(role?: string | null): DashboardRole {
  return role === "seller" || role === "admin" ? role : "buyer"
}

/** Active nav link: exact match for the overview, prefix match for the rest. */
export function getActiveNavHref(
  pathname: string,
  navItems: NavItem[],
  overviewHref: string
) {
  const matches = navItems.filter((item) =>
    item.href === overviewHref
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`)
  )

  // Prefer the longest match so nested pages (e.g. Add Product) win over their parent.
  matches.sort((a, b) => b.href.length - a.href.length)
  return matches[0]?.href ?? null
}
