import type { ReactNode } from "react"

/** Card wrapper with a title and a fixed-height body for charts. */
export function ChartCard({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="font-heading text-base font-semibold text-foreground">
        {title}
      </h2>
      <div className="mt-4 h-64">{children}</div>
    </div>
  )
}
