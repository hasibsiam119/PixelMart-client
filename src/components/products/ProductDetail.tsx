"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowLeft,
  BadgeCheck,
  CircleAlert,
  FileText,
  ImageIcon,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Zap,
} from "lucide-react"
import { toast } from "sonner"

import { ProductReviews } from "@/components/products/ProductReviews"
import { Reveal } from "@/components/shared/Reveal"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError, publicFetch } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { addToCart } from "@/lib/cart"
import { formatDate, formatFileSize, formatPrice } from "@/lib/format"
import type { ProductDetailData } from "@/types/product"

type SessionUser = {
  id?: string
  role?: string
}

type ProductDetailProps = {
  productId: string
}

function ProductDetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-2" aria-busy="true">
      <div className="space-y-3">
        <Skeleton className="aspect-video w-full rounded-3xl" />
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="size-16 rounded-xl" />
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-9 w-4/5" />
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-12 w-full rounded-full" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    </div>
  )
}

function Stars({ value }: { value: number }) {
  const rounded = Math.round(value)

  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={
            star <= rounded
              ? "size-4 fill-amber-400 text-amber-400"
              : "size-4 text-muted-foreground/35"
          }
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

/** Public product page with gallery, information, purchase actions and reviews. */
export function ProductDetail({ productId }: ProductDetailProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const user = session?.user as unknown as SessionUser | undefined
  const isBuyer = Boolean(session) && (user?.role ?? "buyer") === "buyer"

  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${productId}|${reloadKey}`

  const [productState, setProductState] = useState<{
    key: string
    product: ProductDetailData
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasProduct = productState?.key === requestKey
  const product = hasProduct ? productState.product : null
  const error = errorState?.key === requestKey ? errorState.message : null
  const loading = !hasProduct && error === null

  const [galleryState, setGalleryState] = useState({
    productId: "",
    index: 0,
  })
  const [addingToCart, setAddingToCart] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const fetchProduct = useCallback(async () => {
    const result = await publicFetch<{ data: ProductDetailData }>(
      `/products/${encodeURIComponent(productId)}`
    )
    return result.data
  }, [productId])

  useEffect(() => {
    let cancelled = false

    fetchProduct()
      .then((data) => {
        if (cancelled) return
        setProductState({ key: requestKey, product: data })
        setErrorState(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setErrorState({
          key: requestKey,
          message: err instanceof Error ? err.message : "Something went wrong",
        })
      })

    return () => {
      cancelled = true
    }
  }, [fetchProduct, requestKey])

  // Refresh product data (for example after a review changes the rating)
  // without replacing the whole page with a loading skeleton.
  const refreshProduct = useCallback(async () => {
    try {
      const data = await fetchProduct()
      setProductState({ key: requestKey, product: data })
    } catch {
      // Keep the current product on screen if a background refresh fails.
    }
  }, [fetchProduct, requestKey])

  const images = useMemo(() => {
    if (!product) return []
    return Array.from(
      new Set(
        [product.thumbnail, ...(product.previewImages ?? [])].filter(
          (value): value is string => Boolean(value)
        )
      )
    )
  }, [product])

  // Reset the selected gallery image whenever a different product loads.
  const activeImage =
    images.length > 0
      ? Math.min(
          galleryState.productId === product?.id ? galleryState.index : 0,
          images.length - 1
        )
      : 0
  const setActiveImage = (index: number) =>
    setGalleryState({ productId: product?.id ?? "", index })

  const isOwnProduct = Boolean(
    session && user?.id && product && user.id === product.sellerId
  )

  const loginHref = `/login?callbackUrl=${encodeURIComponent(
    pathname || `/products/${productId}`
  )}`

  const redirectToLogin = (callbackUrl: string) => {
    router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`)
  }

  const handleAddToCart = async () => {
    if (!product || addingToCart) return
    setActionError(null)

    if (!session) {
      redirectToLogin(pathname || `/products/${product.slug || product.id}`)
      return
    }

    if (!isBuyer) {
      const message = "Only buyer accounts can purchase products."
      setActionError(message)
      toast.error(message)
      return
    }

    if (isOwnProduct) {
      const message = "You cannot buy your own product."
      setActionError(message)
      toast.error(message)
      return
    }

    setAddingToCart(true)

    try {
      const result = await addToCart(product.id)
      toast.success(result.message || "Product added to cart")
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not add the product to cart."
      setActionError(message)
      if (err instanceof ApiError && err.status === 409) {
        toast.info(message)
      } else {
        toast.error(message)
      }
    } finally {
      setAddingToCart(false)
    }
  }

  const handleBuyNow = () => {
    if (!product) return
    setActionError(null)

    if (!session) {
      redirectToLogin(`/checkout?productId=${encodeURIComponent(product.id)}`)
      return
    }

    if (!isBuyer) {
      const message = "Only buyer accounts can purchase products."
      setActionError(message)
      toast.error(message)
      return
    }

    if (isOwnProduct) {
      const message = "You cannot buy your own product."
      setActionError(message)
      toast.error(message)
      return
    }

    router.push(`/checkout?productId=${encodeURIComponent(product.id)}`)
  }

  if (loading) {
    return (
      <section className="section-y">
        <div className="container">
          <Skeleton className="h-5 w-32" />
          <div className="mt-6">
            <ProductDetailSkeleton />
          </div>
        </div>
      </section>
    )
  }

  if (error || !product) {
    const notFound = error === "Product not found"

    return (
      <section className="section-y">
        <div className="container">
          <Reveal className="mx-auto max-w-md">
            <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <CircleAlert className="size-8" aria-hidden="true" />
              </div>
              <h1 className="mt-5 text-3xl">
                {notFound ? "Product not found" : "Could not load product"}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {notFound
                  ? "This product may have been removed or is no longer available."
                  : (error ?? "Something went wrong. Please try again.")}
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                {!notFound ? (
                  <Button onClick={() => setReloadKey((key) => key + 1)}>
                    <RefreshCw data-icon="inline-start" aria-hidden="true" />
                    Try again
                  </Button>
                ) : null}
                <Button
                  variant={notFound ? "default" : "outline"}
                  render={<Link href="/explore" />}
                  nativeButton={false}
                >
                  Explore Products
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    )
  }

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price
  const currentPrice = hasDiscount ? (product.discountPrice as number) : product.price
  const discountPercent = hasDiscount
    ? Math.round(((product.price - currentPrice) / product.price) * 100)
    : 0

  const categoryHref = product.categorySlug
    ? `/explore?category=${encodeURIComponent(product.categorySlug)}`
    : product.category
      ? `/explore?category=${encodeURIComponent(product.category)}`
      : null

  const sellerHref = product.seller?.profileUrl || `/sellers/${product.sellerId}`
  const sellerName = product.sellerName || product.seller?.name || "PixelMart seller"
  const sellerInitial = sellerName.charAt(0).toUpperCase() || "S"
  const activeImageSrc = images[activeImage] ?? images[0] ?? ""

  return (
    <section className="section-y">
      <div className="container">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Explore
          </Link>
          {product.categoryName ? (
            <>
              <span aria-hidden="true">/</span>
              {categoryHref ? (
                <Link
                  href={categoryHref}
                  className="transition-colors hover:text-primary"
                >
                  {product.categoryName}
                </Link>
              ) : (
                <span>{product.categoryName}</span>
              )}
            </>
          ) : null}
          <span aria-hidden="true">/</span>
          <span className="truncate text-foreground">{product.name}</span>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-border bg-muted">
              {activeImageSrc ? (
                <Image
                  src={activeImageSrc}
                  alt={`${product.name} preview ${activeImage + 1}`}
                  fill
                  unoptimized
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain"
                />
              ) : (
                <span className="flex h-full items-center justify-center text-muted-foreground">
                  <ImageIcon className="size-10" aria-hidden="true" />
                </span>
              )}
            </div>

            {images.length > 1 ? (
              <div className="flex flex-wrap gap-2">
                {images.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`Show image ${index + 1}`}
                    aria-pressed={activeImage === index}
                    className={
                      activeImage === index
                        ? "relative size-20 overflow-hidden rounded-xl border-2 border-primary bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                        : "relative size-20 overflow-hidden rounded-xl border border-border bg-muted outline-none transition-colors hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/50"
                    }
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      unoptimized
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Summary and purchase actions */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.categoryName ? (
                categoryHref ? (
                  <Badge
                    variant="secondary"
                    render={<Link href={categoryHref} />}
                  >
                    {product.categoryName}
                  </Badge>
                ) : (
                  <Badge variant="secondary">{product.categoryName}</Badge>
                )
              ) : null}
              {product.fileType ? (
                <Badge variant="outline">
                  <FileText aria-hidden="true" />
                  {product.fileType.toUpperCase()}
                </Badge>
              ) : null}
              {product.hasFile ? (
                <Badge variant="outline">
                  <ShieldCheck aria-hidden="true" />
                  Instant download
                </Badge>
              ) : null}
            </div>

            <h1 className="mt-3 text-3xl leading-tight sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <Stars value={Number(product.ratingAverage) || 0} />
                {product.ratingCount > 0 ? (
                  <>
                    <span className="font-semibold text-foreground">
                      {Number(product.ratingAverage).toFixed(1)}
                    </span>
                    <span>
                      ({product.ratingCount}{" "}
                      {product.ratingCount === 1 ? "review" : "reviews"})
                    </span>
                  </>
                ) : (
                  <span>No reviews yet</span>
                )}
              </span>
              <span>
                {product.totalSales ?? 0}{" "}
                {(product.totalSales ?? 0) === 1 ? "sale" : "sales"}
              </span>
            </div>

            {product.shortDescription ? (
              <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-muted-foreground sm:text-base">
                {product.shortDescription}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap items-baseline gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <span className="text-3xl font-bold text-foreground">
                {formatPrice(currentPrice)}
              </span>
              {hasDiscount ? (
                <>
                  <span className="text-base text-muted-foreground line-through">
                    {formatPrice(product.price)}
                  </span>
                  <Badge>{discountPercent}% off</Badge>
                </>
              ) : null}
            </div>

            <div className="mt-5 rounded-2xl border border-border bg-card p-4 shadow-sm">
              <Link
                href={sellerHref}
                className="group flex items-center gap-3 outline-none"
              >
                <Avatar className="size-11">
                  {product.seller?.image ? (
                    <AvatarImage src={product.seller.image} alt={sellerName} />
                  ) : null}
                  <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                    {sellerInitial}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">Sold by</p>
                  <p className="flex items-center gap-1.5 truncate font-semibold text-foreground group-hover:text-primary">
                    <Store className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{sellerName}</span>
                    <BadgeCheck
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  </p>
                </div>
                <span className="shrink-0 text-sm font-medium text-primary">
                  View store
                </span>
              </Link>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-2xl border border-border bg-background/60 p-3">
                <dt className="text-xs text-muted-foreground">File type</dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {product.fileType ? product.fileType.toUpperCase() : "—"}
                </dd>
              </div>
              <div className="rounded-2xl border border-border bg-background/60 p-3">
                <dt className="text-xs text-muted-foreground">File size</dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {product.fileSize ? formatFileSize(product.fileSize) : "—"}
                </dd>
              </div>
              <div className="rounded-2xl border border-border bg-background/60 p-3">
                <dt className="text-xs text-muted-foreground">Updated</dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {formatDate(product.updatedAt)}
                </dd>
              </div>
            </dl>

            {isOwnProduct ? (
              <p className="mt-5 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                This is your own product, so it can&apos;t be purchased from your
                account.
              </p>
            ) : session && !isBuyer ? (
              <p className="mt-5 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Purchasing is only available to buyer accounts.
              </p>
            ) : null}

            {actionError ? (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p>{actionError}</p>
              </div>
            ) : null}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Button
                size="lg"
                className="w-full"
                onClick={handleBuyNow}
                disabled={isSessionPending || isOwnProduct}
              >
                <Zap data-icon="inline-start" aria-hidden="true" />
                Buy Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full"
                onClick={handleAddToCart}
                disabled={
                  isSessionPending || addingToCart || isOwnProduct
                }
              >
                {addingToCart ? (
                  <>
                    <LoaderCircle
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    Adding...
                  </>
                ) : (
                  <>
                    <ShoppingCart data-icon="inline-start" aria-hidden="true" />
                    Add to Cart
                  </>
                )}
              </Button>
            </div>

            {!session && !isSessionPending ? (
              <p className="mt-3 text-center text-xs text-muted-foreground">
                You will be asked to{" "}
                <Link
                  href={loginHref}
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  log in
                </Link>{" "}
                as a buyer before purchasing.
              </p>
            ) : null}

            {product.tags && product.tags.length > 0 ? (
              <div className="mt-6">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Tags
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {product.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      render={
                        <Link
                          href={`/explore?search=${encodeURIComponent(tag)}`}
                        />
                      }
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Description */}
        <Reveal className="mt-12">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl">About this product</h2>
            <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-foreground/80 sm:text-base">
              {product.fullDescription || product.shortDescription || "No description provided."}
            </p>
          </div>
        </Reveal>

        {/* Reviews */}
        <ProductReviews
          productId={product.id}
          productName={product.name}
          sellerId={product.sellerId}
          ratingAverage={Number(product.ratingAverage) || 0}
          ratingCount={product.ratingCount ?? 0}
          onRatingChanged={refreshProduct}
        />
      </div>
    </section>
  )
}
