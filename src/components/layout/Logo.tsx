import Link from "next/link"

import { cn } from "@/lib/utils"

type LogoProps = {
  /** "dark" for light surfaces, "light" for the deep-indigo footer. */
  variant?: "dark" | "light"
  className?: string
}

/** Pixel-art "P" with a floating coral pixel, drawn on a 4×4 grid. */
const PIXELS = [
  { col: 0, row: 0 },
  { col: 1, row: 0 },
  { col: 2, row: 0 },
  { col: 0, row: 1 },
  { col: 2, row: 1 },
  { col: 0, row: 2 },
  { col: 1, row: 2 },
  { col: 2, row: 2 },
  { col: 0, row: 3 },
] as const

const CELL = 6
const GAP = 2
const OFFSET = 1

export function Logo({ variant = "dark", className }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="PixelMart — home"
      className={cn(
        "group inline-flex shrink-0 items-center gap-2.5 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <svg
        viewBox="0 0 32 32"
        className="size-8 shrink-0"
        aria-hidden="true"
        focusable="false"
      >
        {PIXELS.map(({ col, row }) => (
          <rect
            key={`${col}-${row}`}
            x={OFFSET + col * (CELL + GAP)}
            y={OFFSET + row * (CELL + GAP)}
            width={CELL}
            height={CELL}
            rx={1.5}
            fill="var(--primary)"
          />
        ))}
        <rect
          x={OFFSET + 3 * (CELL + GAP)}
          y={OFFSET}
          width={CELL}
          height={CELL}
          rx={1.5}
          fill="var(--accent)"
          className="transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </svg>
      <span
        className={cn(
          "font-heading text-2xl leading-none font-bold tracking-tight",
          variant === "light" ? "text-background" : "text-foreground"
        )}
      >
        PixelMart
      </span>
    </Link>
  )
}
