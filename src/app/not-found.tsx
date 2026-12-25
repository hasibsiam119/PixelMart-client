import Link from "next/link"
import { Compass, House } from "lucide-react"

import { Logo } from "@/components/layout/Logo"
import { Button } from "@/components/ui/button"

/** Friendly 404 page for unmatched routes and `notFound()` calls. */
export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
        <span className="inline-flex rounded-full bg-accent/15 px-3 py-1 font-heading text-xs font-bold tracking-widest text-foreground uppercase">
          Error 404
        </span>

        <h1 className="mt-5 text-3xl sm:text-4xl">Page not found</h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page you are looking for does not exist or may have been moved.
          Explore PixelMart or head back home instead.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button render={<Link href="/" />} nativeButton={false}>
            <House data-icon="inline-start" aria-hidden="true" />
            Go Home
          </Button>
          <Button
            variant="outline"
            render={<Link href="/explore" />}
            nativeButton={false}
          >
            <Compass data-icon="inline-start" aria-hidden="true" />
            Explore Products
          </Button>
        </div>
      </div>

      <Logo className="mt-8" />
    </main>
  )
}
