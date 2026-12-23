import Link from "next/link"
import Image from "next/image"
import { ImageIcon, Star, Store } from "lucide-react"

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

  const href = `/products/${product.slug || product.id}`

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={href}
        className="relative aspect-video w-full shrink-0 overflow-hidden bg-muted"
        aria-label={`View ${product.name}`}
      >
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-muted-foreground">
            <ImageIcon className="size-8" aria-hidden="true" />
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary">
            {product.categoryName || "Uncategorised"}
          </Badge>
        </div>

        <h3 className="mt-2 line-clamp-2 text-base leading-snug">
          <Link href={href} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>

        <p className="mt-1.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
          <Store className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{product.sellerName || "PixelMart seller"}</span>
        </p>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          {product.ratingCount > 0 ? (
            <>
              <Star
                className="size-3.5 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              <span className="font-medium text-foreground">
                {Number(product.ratingAverage).toFixed(1)}
              </span>
              <span>({product.ratingCount})</span>
            </>
          ) : (
            <span>No ratings yet</span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-baseline gap-1.5">
            {hasDiscount && product.discountPrice !== null ? (
              <>
                <span className="text-lg font-bold text-foreground">
                  {formatPrice(product.discountPrice)}
                </span>
                <span className="text-xs text-muted-foreground line-through">
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="text-lg font-bold text-foreground">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            render={<Link href={href} />}
            nativeButton={false}
          >
            View Details
          </Button>
        </div>
      </div>
    </article>
  )
}
