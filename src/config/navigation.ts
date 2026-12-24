export type NavItem = {
  label: string
  href: string
}

/** Primary links shared by the desktop navbar and the mobile drawer. */
export const mainNavItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "Become a Seller", href: "/become-a-seller" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]

/** Quick links listed in the footer. */
export const footerNavItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "Become a Seller", href: "/become-a-seller" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]

/** Hide "Become a Seller" once the user is already a seller or admin. */
export function getMainNavItems(role?: string | null): NavItem[] {
  if (role === "seller" || role === "admin") {
    return mainNavItems.filter((item) => item.href !== "/become-a-seller")
  }
  return mainNavItems
}

/** True when `pathname` is `href` itself or a nested route beneath it. */
export function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}
