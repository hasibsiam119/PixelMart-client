"use client"

import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"
import { toast } from "sonner"

import {
  FacebookIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/icons/social-icons"
import { Logo } from "@/components/layout/Logo"
import { Reveal } from "@/components/shared/Reveal"
import { footerNavItems } from "@/config/navigation"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

const socialLinks = [
  { label: "Facebook", href: siteConfig.social.facebook, Icon: FacebookIcon },
  { label: "Instagram", href: siteConfig.social.instagram, Icon: InstagramIcon },
  { label: "LinkedIn", href: siteConfig.social.linkedin, Icon: LinkedInIcon },
  { label: "GitHub", href: siteConfig.social.github, Icon: GitHubIcon },
  { label: "X", href: siteConfig.social.x, Icon: XIcon },
] as const

const footerLinkClassName =
  "rounded-sm text-sm text-white/70 transition-colors duration-200 outline-none hover:text-white focus-visible:text-white focus-visible:underline focus-visible:decoration-accent focus-visible:decoration-2 focus-visible:underline-offset-4 focus-visible:ring-2 focus-visible:ring-highlight focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark dark:focus-visible:decoration-highlight dark:focus-visible:ring-offset-surface-dark-deep"

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-heading text-sm leading-6 font-semibold tracking-[0.16em] text-white uppercase">
      {children}
    </h2>
  )
}

export function Footer() {
  const year = new Date().getFullYear()
  const { contact } = siteConfig
  const phoneHref = `tel:${contact.phone.replace(/[^\d+]/g, "")}`

  return (
    <footer className="relative bg-surface-dark text-white dark:bg-surface-dark-deep">
      {/* Subtle brand accent along the top edge */}
      <div
        aria-hidden="true"
        className="h-0.5 w-full bg-linear-to-r from-primary via-accent to-primary"
      />

      <div className="container section-y">
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-10">
          {/* Column 1 — brand */}
          <Reveal>
            <Logo variant="light" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/70">
              {siteConfig.description}
            </p>
          </Reveal>

          {/* Column 2 — quick links */}
          <Reveal delay={0.06}>
            <FooterHeading>Quick Links</FooterHeading>
            <ul className="mt-5 space-y-3">
              {footerNavItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      footerLinkClassName,
                      "group inline-flex items-center"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-px w-0 bg-accent transition-all duration-200 group-hover:mr-2 group-hover:w-3"
                    />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Column 3 — contact info */}
          <Reveal delay={0.12}>
            <FooterHeading>Contact Info</FooterHeading>
            <ul className="mt-5 space-y-4">
              <li className="flex items-start gap-3">
                <Mail
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-accent dark:text-highlight"
                />
                <a
                  href={`mailto:${contact.email}`}
                  className={cn(footerLinkClassName, "break-all")}
                >
                  {contact.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-accent dark:text-highlight"
                />
                <a href={phoneHref} className={footerLinkClassName}>
                  {contact.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-accent dark:text-highlight"
                />
                <address className="text-sm leading-relaxed text-white/70 not-italic">
                  {contact.address.street}
                  <br />
                  {contact.address.city}
                  <br />
                  {contact.address.country}
                </address>
              </li>
            </ul>
          </Reveal>

          {/* Column 4 — social links */}
          <Reveal delay={0.18}>
            <FooterHeading>Follow Us</FooterHeading>
            <ul className="mt-5 flex flex-wrap items-center gap-2.5">
              {socialLinks.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    onClick={(event) => {
                      event.preventDefault()
                      toast(`${label} link coming soon`, {
                        description: `PixelMart on ${label} will be available soon.`,
                      })
                    }}
                    aria-label={`PixelMart on ${label}`}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-highlight focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark dark:focus-visible:ring-offset-surface-dark-deep"
                  >
                    <Icon className="size-4.5" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-3 py-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            <Link href="/privacy-policy" className={footerLinkClassName}>
              Privacy Policy
            </Link>
            <Link href="/terms" className={footerLinkClassName}>
              Terms &amp; Conditions
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
