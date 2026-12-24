"use client"

import {
  createContext,
  useContext,
  type CSSProperties,
  type ReactNode,
} from "react"

import { cn } from "@/lib/utils"

const DuplicateContext = createContext(false)

/** True while rendering the aria-hidden second copy of marquee children. */
export function useMarqueeDuplicate() {
  return useContext(DuplicateContext)
}

type MarqueeProps = {
  children: ReactNode
  reverse?: boolean
  /** Duration in seconds for one full loop. */
  speed?: number
  className?: string
}

/** Infinite horizontal marquee; pauses on hover and respects reduced motion. */
export function Marquee({
  children,
  reverse = false,
  speed = 40,
  className,
}: MarqueeProps) {
  return (
    <div
      className={cn("marquee", className)}
      style={{ "--marquee-duration": `${speed}s` } as CSSProperties}
    >
      <div className={cn("marquee-track", reverse && "marquee-reverse")}>
        <div className="marquee-group">{children}</div>
        <DuplicateContext.Provider value={true}>
          <div className="marquee-group" aria-hidden="true" data-marquee-copy>
            {children}
          </div>
        </DuplicateContext.Provider>
      </div>
    </div>
  )
}
