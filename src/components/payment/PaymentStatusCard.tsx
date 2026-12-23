import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { Reveal } from "@/components/shared/Reveal"
import { cn } from "@/lib/utils"

const toneStyles = {
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  danger: "bg-red-100 text-red-700",
  neutral: "bg-primary/10 text-primary",
} as const

type PaymentStatusCardProps = {
  icon: LucideIcon
  tone?: keyof typeof toneStyles
  iconClassName?: string
  eyebrow?: string
  title: string
  description: string
  children?: ReactNode
  actions?: ReactNode
}

/** Centered card shared by the payment success, cancelled and failed pages. */
export function PaymentStatusCard({
  icon: Icon,
  tone = "neutral",
  iconClassName,
  eyebrow,
  title,
  description,
  children,
  actions,
}: PaymentStatusCardProps) {
  return (
    <section className="section-y">
      <div className="container">
        <Reveal className="mx-auto max-w-xl">
          <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
            <div
              className={cn(
                "mx-auto flex size-16 items-center justify-center rounded-2xl",
                toneStyles[tone]
              )}
            >
              <Icon
                className={cn("size-8", iconClassName)}
                aria-hidden="true"
              />
            </div>

            {eyebrow ? (
              <p className="mt-5 font-heading text-xs font-bold tracking-widest text-muted-foreground uppercase">
                {eyebrow}
              </p>
            ) : null}

            <h1 className="mt-2 text-3xl sm:text-4xl">{title}</h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              {description}
            </p>

            {children}

            {actions ? (
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                {actions}
              </div>
            ) : null}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
