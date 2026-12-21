export type NavItem = {
  label: string
  href: string
}

/** Primary links shared by the desktop navbar and the mobile drawer. */
export const mainNavItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "Become a Seller", href: "/become-a-seller" },
]

/** True when `pathname` is `href` itself or a nested route beneath it. */
export function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}
