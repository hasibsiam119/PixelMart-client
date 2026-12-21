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

/** Quick links listed in the footer. */
export const footerNavItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "Become a Seller", href: "/become-a-seller" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]

/** True when `pathname` is `href` itself or a nested route beneath it. */
export function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}
