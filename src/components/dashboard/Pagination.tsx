import { Button } from "@/components/ui/button"

type PaginationProps = {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  /** Disable both buttons while a request is running. */
  disabled?: boolean
  /** Optional total count shown next to the page numbers. */
  total?: number
}

/** Previous / Next controls with a "Page X of Y" label. */
export function Pagination({
  page,
  totalPages,
  onPageChange,
  disabled = false,
  total,
}: PaginationProps) {
  const safePage = Math.max(1, page)
  const safeTotalPages = Math.max(1, totalPages)

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border p-4 sm:flex-row">
      <p className="text-sm text-muted-foreground">
        Page {safePage} of {safeTotalPages}
        {typeof total === "number" ? (
          <span className="hidden sm:inline">
            {" "}
            · {total} {total === 1 ? "result" : "results"}
          </span>
        ) : null}
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          disabled={disabled || safePage <= 1}
        >
          Previous
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onPageChange(safePage + 1)}
          disabled={disabled || safePage >= safeTotalPages}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
