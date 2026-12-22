"use client"

import type { ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

// Chip colours for each asset type label.
const tagTones = {
  primary: "bg-primary text-primary-foreground",
  accent: "bg-accent text-accent-foreground",
  highlight: "bg-highlight text-foreground",
  ink: "bg-foreground text-background",
} as const

/* ------------------------------------------------------------------ */
/* Small pure-CSS mockups used inside each floating card              */
/* ------------------------------------------------------------------ */

function TemplateMock() {
  return (
    <div className="p-2.5 pt-4 sm:p-3.5 sm:pt-5">
      {/* Mini browser window */}
      <div className="overflow-hidden rounded-lg border border-border bg-background">
        <div className="flex items-center gap-1 border-b border-border bg-white px-2 py-1.5">
          <span className="size-1.5 rounded-full bg-accent" />
          <span className="size-1.5 rounded-full bg-highlight" />
          <span className="size-1.5 rounded-full bg-primary/60" />
          <span className="ml-1.5 h-1.5 flex-1 rounded-full bg-muted" />
        </div>

        <div className="p-2 sm:p-2.5">
          <div className="grid grid-cols-[1.15fr_0.85fr] items-center gap-2">
            {/* Hero text bars + button */}
            <div className="space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-foreground/80 sm:h-2" />
              <div className="h-1.5 w-4/5 rounded-full bg-foreground/25 sm:h-2" />
              <div className="h-1.5 w-3/5 rounded-full bg-foreground/15 sm:h-2" />
              <div className="mt-2 h-3 w-12 rounded-full bg-primary sm:h-4 sm:w-16" />
            </div>

            {/* Hero image block */}
            <div className="aspect-[4/3] rounded-md bg-linear-to-br from-primary via-primary/75 to-accent p-1.5">
              <div className="flex h-full flex-col justify-end gap-1">
                <div className="h-1.5 w-3/4 rounded-full bg-white/80" />
                <div className="h-1.5 w-1/2 rounded-full bg-white/50" />
              </div>
            </div>
          </div>

          {/* Three tiny feature blocks */}
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            <div className="h-4 rounded-md bg-secondary sm:h-5" />
            <div className="h-4 rounded-md bg-primary/15 sm:h-5" />
            <div className="h-4 rounded-md bg-accent/15 sm:h-5" />
          </div>
        </div>
      </div>
    </div>
  )
}

function CodeMock() {
  return (
    <div className="space-y-1.5 p-2.5 pt-4 font-mono text-[8px] leading-relaxed sm:p-3.5 sm:pt-5 sm:text-[10px]">
      <p className="whitespace-nowrap">
        <span className="text-accent">const</span>{" "}
        <span className="text-highlight">kit</span>{" "}
        <span className="text-background/50">=</span>{" "}
        <span className="text-background/90">createKit()</span>
      </p>
      <p className="pl-2 whitespace-nowrap sm:pl-3">
        <span className="text-highlight">theme</span>
        <span className="text-background/50">:</span>{" "}
        <span className="text-background/90">{'"violet"'}</span>
        <span className="text-background/50">,</span>
      </p>
      <p className="pl-2 whitespace-nowrap sm:pl-3">
        <span className="text-highlight">ready</span>
        <span className="text-background/50">:</span>{" "}
        <span className="text-accent">true</span>
        <span className="text-background/50">,</span>
      </p>
      <p className="whitespace-nowrap">
        <span className="text-background/50">{"}"}</span>
      </p>
    </div>
  )
}

function UiKitMock() {
  return (
    <div className="space-y-2 p-3 pt-5 sm:space-y-2.5 sm:p-4 sm:pt-6">
      {/* Colour swatches */}
      <div className="flex items-center gap-1.5">
        <span className="size-4 rounded-full bg-primary sm:size-5" />
        <span className="size-4 rounded-full bg-accent sm:size-5" />
        <span className="size-4 rounded-full bg-highlight sm:size-5" />
        <span className="size-4 rounded-full bg-foreground sm:size-5" />
        <span className="ml-auto h-1.5 w-8 rounded-full bg-muted" />
      </div>

      {/* Button + toggle */}
      <div className="flex items-center gap-2">
        <div className="h-5 flex-1 rounded-full bg-primary sm:h-6" />
        <div className="flex h-5 w-9 shrink-0 items-center rounded-full bg-primary/25 p-0.5 sm:h-6 sm:w-10">
          <div className="size-4 rounded-full bg-primary sm:size-5" />
        </div>
      </div>

      {/* Input field */}
      <div className="flex h-6 items-center gap-2 rounded-lg border border-border bg-background px-2 sm:h-7">
        <div className="h-1.5 w-1/2 rounded-full bg-muted-foreground/30" />
      </div>

      {/* Avatar stack + label */}
      <div className="flex items-center gap-2">
        <div className="flex -space-x-1.5">
          <span className="size-4 rounded-full border-2 border-card bg-accent sm:size-5" />
          <span className="size-4 rounded-full border-2 border-card bg-primary sm:size-5" />
          <span className="size-4 rounded-full border-2 border-card bg-highlight sm:size-5" />
        </div>
        <div className="h-1.5 w-16 rounded-full bg-muted" />
      </div>
    </div>
  )
}

function IllustrationMock() {
  return (
    <div className="p-2.5 pt-4 sm:p-3.5 sm:pt-5">
      <div className="relative aspect-[5/4] overflow-hidden rounded-xl bg-linear-to-br from-primary/15 via-accent/10 to-highlight/30">
        {/* Violet circle */}
        <div className="absolute -top-3 -left-3 size-14 rounded-full bg-primary sm:size-20" />
        {/* Ink ring */}
        <div className="absolute top-2 right-3 size-7 rounded-full border-[5px] border-foreground/80 sm:top-3 sm:right-4 sm:size-10" />
        {/* Lime squircle */}
        <div className="absolute bottom-2 left-5 size-8 rotate-12 rounded-xl bg-highlight ring-2 ring-foreground/80 sm:bottom-3 sm:left-7 sm:size-11" />
        {/* Coral triangle */}
        <div className="absolute right-4 bottom-3 h-0 w-0 border-r-[18px] border-b-[30px] border-l-[18px] border-r-transparent border-b-accent border-l-transparent sm:right-5 sm:bottom-4 sm:border-r-[24px] sm:border-b-[40px] sm:border-l-[24px]" />
        {/* Small centre dot */}
        <div className="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-white sm:size-4" />
      </div>
    </div>
  )
}

function EbookMock() {
  return (
    <div className="p-2 pt-4 sm:p-2.5 sm:pt-5">
      {/* Mini book cover */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-linear-to-br from-primary via-primary to-foreground p-2.5 pl-4 text-primary-foreground sm:p-3 sm:pl-5">
        {/* Spine */}
        <div className="absolute inset-y-0 left-0 w-1.5 bg-black/20 sm:w-2" />
        {/* Lime accent circle */}
        <div className="absolute top-2 right-2 size-5 rounded-full bg-highlight sm:top-3 sm:right-3 sm:size-6" />

        <div className="flex h-full flex-col justify-between">
          <div className="mt-3 space-y-1 sm:mt-4">
            <div className="h-1.5 w-4/5 rounded-full bg-white/90" />
            <div className="h-1.5 w-3/5 rounded-full bg-white/60" />
          </div>
          <div>
            <div className="mb-2 h-px w-full bg-white/25" />
            <div className="h-1 w-1/2 rounded-full bg-highlight" />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Collage configuration                                              */
/* ------------------------------------------------------------------ */

type AssetCard = {
  label: string
  tone: keyof typeof tagTones
  /** Absolute position and width inside the square collage. */
  position: string
  rotate: string
  surface: string
  /** Floating loop timing (seconds). */
  duration: number
  delay: number
  content: ReactNode
}

const assetCards: AssetCard[] = [
  {
    label: "Template",
    tone: "primary",
    position: "top-[3%] left-0 z-20 w-[58%]",
    rotate: "-rotate-3",
    surface: "border-border bg-card",
    duration: 6,
    delay: 0,
    content: <TemplateMock />,
  },
  {
    label: "UI Kit",
    tone: "ink",
    position: "bottom-[4%] left-[2%] z-10 w-[45%]",
    rotate: "rotate-2",
    surface: "border-border bg-card",
    duration: 6.8,
    delay: 0.4,
    content: <UiKitMock />,
  },
  {
    label: "Source Code",
    tone: "highlight",
    position: "top-[14%] right-0 z-10 w-[46%]",
    rotate: "rotate-3",
    surface: "border-white/10 bg-foreground text-background",
    duration: 7.4,
    delay: 0.8,
    content: <CodeMock />,
  },
  {
    label: "Illustration",
    tone: "accent",
    position: "right-[1%] bottom-[2%] z-10 w-[43%]",
    rotate: "-rotate-2",
    surface: "border-border bg-card",
    duration: 8,
    delay: 0.2,
    content: <IllustrationMock />,
  },
  {
    label: "E-book",
    tone: "primary",
    // Hidden on the smallest screens to keep the collage tidy.
    position: "top-[45%] left-[36%] z-30 hidden w-[27%] sm:block",
    rotate: "rotate-2",
    surface: "border-border bg-card",
    duration: 5.6,
    delay: 0.6,
    content: <EbookMock />,
  },
]

/** Floating collage of five digital asset types, built with pure CSS. */
export function AssetPreview() {
  const prefersReducedMotion = useReducedMotion()
  const shouldFloat = !prefersReducedMotion

  return (
    <div
      role="img"
      aria-label="Preview collage of digital products: a website template, a UI kit, source code, an illustration and an e-book cover."
      className="relative mx-auto aspect-square w-full max-w-[520px]"
    >
      {/* Soft glow behind the cards */}
      <div
        aria-hidden="true"
        className="absolute inset-[10%] rounded-[2.5rem] bg-linear-to-br from-primary/20 via-accent/10 to-highlight/30 blur-2xl"
      />

      <motion.div
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.6,
          delay: prefersReducedMotion ? 0 : 0.15,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative h-full w-full"
      >
        {assetCards.map((card) => (
          <motion.div
            key={card.label}
            className={cn("absolute", card.position)}
            animate={shouldFloat ? { y: [0, -9, 0] } : { y: 0 }}
            transition={
              shouldFloat
                ? {
                    duration: card.duration,
                    delay: card.delay,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : { duration: 0 }
            }
          >
            <div
              className={cn(
                "relative rounded-2xl border shadow-[0_18px_45px_-22px_rgba(20,18,43,0.45)] transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-[0_26px_55px_-22px_rgba(20,18,43,0.5)]",
                card.surface,
                card.rotate
              )}
            >
              {/* Small label chip */}
              <span
                className={cn(
                  "absolute -top-2.5 left-2.5 z-10 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] leading-none font-semibold shadow-sm sm:-top-3 sm:left-3 sm:px-2.5 sm:py-1 sm:text-[11px]",
                  tagTones[card.tone]
                )}
              >
                {card.label}
              </span>

              {card.content}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
