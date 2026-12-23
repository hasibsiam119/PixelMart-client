import Image from "next/image"
import type { ReactNode } from "react"

import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { Badge } from "@/components/ui/badge"
import { formatDate, formatFileSize, formatPrice } from "@/lib/format"
import type { Product } from "@/types/product"

type ProductDetailsProps = {
  product: Product
  /** Admins also see who sells the product. */
  showSeller?: boolean
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm break-words text-foreground">{children}</dd>
    </div>
  )
}

/** Full product details used inside the View dialogs. */
export function ProductDetails({ product, showSeller = false }: ProductDetailsProps) {
  const images = Array.from(
    new Set(
      [product.thumbnail, ...(product.previewImages ?? [])].filter(Boolean)
    )
  )

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price

  return (
    <div className="space-y-5">
      {/* Images gallery */}
      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {images.map((src, index) => (
            <div
              key={`${src}-${index}`}
              className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted"
            >
              <Image
                src={src}
                alt={`${product.name} image ${index + 1}`}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ))}
        </div>
      ) : null}

      {/* Status, category and price */}
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={product.status} />
        {product.categoryName ? (
          <Badge variant="secondary">{product.categoryName}</Badge>
        ) : null}
        <span className="ml-auto text-sm font-semibold text-foreground">
          {hasDiscount && product.discountPrice !== null ? (
            <>
              {formatPrice(product.discountPrice)}{" "}
              <span className="text-xs font-normal text-muted-foreground line-through">
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            formatPrice(product.price)
          )}
        </span>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2">
        <Detail label="Product name">{product.name}</Detail>
        <Detail label="Category">{product.categoryName || "—"}</Detail>
        {showSeller ? (
          <Detail label="Seller">{product.sellerName || "—"}</Detail>
        ) : null}
        <Detail label="File type">
          {product.fileType ? product.fileType.toUpperCase() : "—"}
        </Detail>
        <Detail label="File size">
          {product.fileSize ? formatFileSize(product.fileSize) : "—"}
        </Detail>
        <Detail label="Sales">{product.totalSales ?? 0}</Detail>
        <Detail label="Rating">
          {product.ratingCount > 0
            ? `${Number(product.ratingAverage).toFixed(1)} (${product.ratingCount} reviews)`
            : "No ratings"}
        </Detail>
        <Detail label="Created">{formatDate(product.createdAt)}</Detail>
        <Detail label="Last updated">{formatDate(product.updatedAt)}</Detail>
      </dl>

      <div>
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Short description
        </h3>
        <p className="mt-1 text-sm break-words whitespace-pre-wrap text-foreground">
          {product.shortDescription || "—"}
        </p>
      </div>

      <div>
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Full description
        </h3>
        <p className="mt-1 text-sm break-words whitespace-pre-wrap text-foreground">
          {product.fullDescription || "—"}
        </p>
      </div>

      <div>
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Tags
        </h3>
        {product.tags && product.tags.length > 0 ? (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {product.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-sm text-foreground">—</p>
        )}
      </div>

      {product.rejectionReason ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3">
          <h3 className="text-xs font-medium tracking-wide text-red-700 uppercase">
            Rejection reason
          </h3>
          <p className="mt-1 text-sm break-words whitespace-pre-wrap text-red-800">
            {product.rejectionReason}
          </p>
        </div>
      ) : null}
    </div>
  )
}
