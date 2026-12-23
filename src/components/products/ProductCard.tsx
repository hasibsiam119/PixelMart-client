import Link from "next/link"
import Image from "next/image"
import { ArrowRight, ImageIcon, Star } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/format"
import type { ProductListItem } from "@/types/product"

type ProductCardProps = {
  product: ProductListItem
}

/** Product card used in the public explore grid. */
export function ProductCard({ product }: ProductCardProps) {
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price

  const currentPrice = hasDiscount
    ? (product.discountPrice as number)
    : product.price
  const discountPercent =
    hasDiscount && product.price > 0
      ? Math.round(((product.price - currentPrice) / product.price) * 100)
      : 0

  const href = `/products/${product.slug || product.id}`
  const sellerName = product.sellerName || "PixelMart seller"
  const sellerInitial = sellerName.charAt(0).toUpperCase() || "S"

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_20px_45px_-25px_rgba(20,18,43,0.35)]">
      <Link
        href={href}
        className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-muted"
        aria-label={`View ${product.name}`}
      >
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-muted-foreground">
            <ImageIcon className="size-8" aria-hidden="true" />
          </span>
        )}

        {discountPercent > 0 ? (
          <span className="absolute top-3 left-3 rounded-full bg-highlight px-2.5 py-1 text-[11px] font-bold text-foreground shadow-sm">
            -{discountPercent}%
          </span>
        ) : null}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-foreground/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary" className="max-w-[68%] truncate">
            {product.categoryName || "Uncategorised"}
          </Badge>

          {product.ratingCount > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
              <Star
                className="size-3.5 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              <span className="font-semibold text-foreground">
                {Number(product.ratingAverage).toFixed(1)}
              </span>
              <span>({product.ratingCount})</span>
            </span>
          ) : (
            <span className="shrink-0 text-xs text-muted-foreground">
              No ratings yet
            </span>
          )}
        </div>

        <h3 className="mt-3 line-clamp-2 text-base leading-snug font-semibold">
          <Link
            href={href}
            className="transition-colors duration-200 group-hover:text-primary"
          >
            {product.name}
          </Link>
        </h3>

        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <span
            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary"
            aria-hidden="true"
          >
            {sellerInitial}
          </span>
          <span className="truncate">{sellerName}</span>
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between gap-3 border-t border-border/70 pt-4">
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                Price
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                <span className="font-heading text-xl font-bold tracking-tight text-foreground">
                  {formatPrice(currentPrice)}
                </span>
                {hasDiscount ? (
                  <span className="text-xs text-muted-foreground line-through">
                    {formatPrice(product.price)}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="mt-4 w-full"
            render={<Link href={href} />}
            nativeButton={false}
          >
            View Details
            <ArrowRight
              data-icon="inline-end"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>
    </article>
  )
}
