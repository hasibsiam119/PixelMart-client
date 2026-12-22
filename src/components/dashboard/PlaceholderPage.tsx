import type { LucideIcon } from "lucide-react"

type PlaceholderPageProps = {
  /** Used for the "coming soon" heading (same as the PageHeader title). */
  title: string
  icon: LucideIcon
  description?: string
}

/** Simple "coming soon" card used by every placeholder dashboard page. */
export function PlaceholderPage({
  title,
  icon: Icon,
  description,
}: PlaceholderPageProps) {
  return (
    <section
      aria-label={`${title} placeholder`}
      className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm sm:p-12"
    >
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="size-6" aria-hidden="true" />
      </div>

      <h2 className="mt-5 text-xl sm:text-2xl">{title} coming soon</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description ??
          "We're building this page. It will be available here shortly."}
      </p>
    </section>
  )
}
