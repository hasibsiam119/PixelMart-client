import { LoaderCircle } from "lucide-react"

/** Fallback shown while a dashboard route is loading. */
export default function DashboardLoading() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-3 text-sm text-muted-foreground"
      >
        <LoaderCircle
          className="size-8 animate-spin text-primary"
          aria-hidden="true"
        />
        <span>Loading your dashboard...</span>
      </div>
    </div>
  )
}
