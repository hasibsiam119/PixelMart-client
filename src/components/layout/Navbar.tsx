import Link from "next/link"

/** Temporary shell header — replaced by the full responsive Navbar. */
export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="container flex h-16 items-center">
        <Link
          href="/"
          className="rounded-md font-heading text-xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          PixelMart
        </Link>
      </div>
    </header>
  )
}
