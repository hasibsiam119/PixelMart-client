"use client"

import Link from "next/link"
import { motion, useReducedMotion, type Variants } from "motion/react"
import {
  ArrowRight,
  BadgeCheck,
  Download,
  ShieldCheck,
  Store,
} from "lucide-react"

import { AssetPreview } from "@/components/home/AssetPreview"
import { SearchBar } from "@/components/shared/SearchBar"
import { Button } from "@/components/ui/button"

const popularSearches = ["UI Kits", "Templates", "Source Code", "Illustrations"]

const trustItems = [
  { label: "Instant download", Icon: Download },
  { label: "Secure payment", Icon: ShieldCheck },
  { label: "Verified creators", Icon: BadgeCheck },
]

// Stagger the text blocks as they appear on page load.
const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.04 },
  },
}

export function Hero() {
  const prefersReducedMotion = useReducedMotion()

  // Fade/slide-up for each block; skipped for reduced-motion visitors.
  const itemVariants: Variants = prefersReducedMotion
    ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
    : {
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
        },
      }

  return (
    <section
      aria-labelledby="hero-heading"
      className="section-y relative isolate overflow-hidden"
    >
      {/* Soft brand blobs + dotted grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 size-80 rounded-full bg-primary/15 blur-3xl sm:size-96" />
        <div className="absolute top-1/4 -right-24 size-80 rounded-full bg-accent/15 blur-3xl sm:size-96" />
        <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-highlight/25 blur-3xl" />
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(20, 18, 43, 0.12) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
            maskImage:
              "radial-gradient(ellipse at center, black, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black, transparent 75%)",
          }}
        />
      </div>

      <div className="container relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-10 xl:gap-16">
          {/* Left: copy, search and calls to action */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="min-w-0"
          >
            {/* <motion.div variants={itemVariants}>
            
            </motion.div> */}

            <motion.h1
              id="hero-heading"
              variants={itemVariants}
              className="mt-5 text-4xl leading-[1.06] sm:text-5xl xl:text-6xl"
            >
              Discover digital assets made by{" "}
              <span className="text-primary">creators</span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              Buy website templates, UI kits, source code, graphics, e-books and
              more. Instant downloads, secure payments and fair payouts for
              creators.
            </motion.p>

            <motion.div variants={itemVariants} className="mt-7 max-w-xl">
              <SearchBar
                size="large"
                placeholder="Search templates, UI kits, source code..."
              />
              <p className="mt-2.5 text-xs text-muted-foreground sm:text-sm">
                Search by product name, creator, software or asset type.
              </p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            >
              <Button
                size="lg"
                className="h-12 w-full sm:w-auto"
                render={<Link href="/explore" />}
                nativeButton={false}
              >
                Explore Products
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-12 w-full sm:w-auto"
                render={<Link href="/dashboard/buyer/become-a-seller" />}
                nativeButton={false}
              >
                <Store data-icon="inline-start" aria-hidden="true" />
                Become a Seller
              </Button>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="mt-6 flex flex-wrap items-center gap-2"
            >
              <span className="mr-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Popular:
              </span>
              {popularSearches.map((term) => (
                <Link
                  key={term}
                  href={`/explore?search=${encodeURIComponent(term)}`}
                  className="inline-flex items-center rounded-full border border-border bg-card/80 px-3 py-1.5 text-xs font-medium text-foreground transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-sm"
                >
                  {term}
                </Link>
              ))}
            </motion.div>

            <motion.ul
              variants={itemVariants}
              className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground"
            >
              {trustItems.map(({ label, Icon }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </li>
              ))}
            </motion.ul>
          </motion.div>

          {/* Right: floating asset preview collage */}
          <div className="min-w-0">
            <AssetPreview />
          </div>
        </div>
      </div>
    </section>
  )
}
