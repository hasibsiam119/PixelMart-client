import type { LucideIcon } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

type StatCardProps = {
  label: string
  value: string | number
  icon: LucideIcon
  /** Show a skeleton in place of the value while data loads. */
  loading?: boolean
  /** Small line under the value, e.g. a breakdown. */
  subtext?: string
  className?: string
}

/** Small stat card; swap the placeholder value for real data later. */
export function StatCard({
  label,
  value,
  icon: Icon,
  loading = false,
  subtext,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow duration-200 hover:shadow-md",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>

          {loading ? (
            <Skeleton className="mt-3 h-8 w-20" />
          ) : (
            <p className="mt-2 font-heading text-3xl leading-none font-bold tracking-tight text-foreground">
              {value}
            </p>
          )}

          {!loading && subtext ? (
            <p className="mt-2 text-xs text-muted-foreground">{subtext}</p>
          ) : null}
        </div>

        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
