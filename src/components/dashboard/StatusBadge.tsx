import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { ProductStatus } from "@/types/product"

const STATUS_LABELS: Record<ProductStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  archived: "Archived",
}

// pending amber, approved green, rejected red, archived gray
const STATUS_CLASSES: Record<ProductStatus, string> = {
  pending: "border-amber-200 bg-amber-100 text-amber-800",
  approved: "border-emerald-200 bg-emerald-100 text-emerald-800",
  rejected: "border-red-200 bg-red-100 text-red-800",
  archived: "border-slate-200 bg-slate-100 text-slate-700",
}

type StatusBadgeProps = {
  status: ProductStatus
  className?: string
}

/** Colored badge for product moderation statuses. */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn("font-medium", STATUS_CLASSES[status], className)}
    >
      {STATUS_LABELS[status] ?? status}
    </Badge>
  )
}
