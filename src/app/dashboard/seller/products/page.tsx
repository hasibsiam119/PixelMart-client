"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  CircleAlert,
  CirclePlus,
  Eye,
  LoaderCircle,
  Package,
  Pencil,
  Search,
  Star,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { Pagination } from "@/components/dashboard/Pagination"
import { ProductDetails } from "@/components/dashboard/ProductDetails"
import { StatusBadge } from "@/components/dashboard/StatusBadge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { apiFetch } from "@/lib/api"
import { formatDate, formatPrice } from "@/lib/format"
import { useDebounce } from "@/lib/useDebounce"
import type { PageResult, Product } from "@/types/product"

const FILTERS = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "Archived", value: "archived" },
] as const

export default function SellerProductsPage() {
  // Filters and pagination
  const [statusFilter, setStatusFilter] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const debouncedSearch = useDebounce(searchInput, 400)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)

  // Result is tagged with the query it belongs to, so loading/error are derived.
  const queryKey = JSON.stringify([
    statusFilter,
    debouncedSearch,
    page,
    reloadKey,
  ])

  const [result, setResult] = useState<{
    key: string
    data: Product[]
    total: number
    totalPages: number
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasCurrentResult = result?.key === queryKey
  const products = hasCurrentResult ? result.data : []
  const total = hasCurrentResult ? result.total : 0
  const totalPages = hasCurrentResult ? result.totalPages : 0
  const error = errorState?.key === queryKey ? errorState.message : null
  const loading = !hasCurrentResult && error === null

  // Dialogs
  const [viewTarget, setViewTarget] = useState<Product | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams()
    params.set("status", statusFilter)
    params.set("search", debouncedSearch)
    params.set("page", String(page))
    params.set("limit", "10")

    apiFetch<PageResult<Product>>(
      `/seller/products?${params.toString()}`,
      { signal: controller.signal }
    )
      .then((response) => {
        // Current page no longer exists: go to the last available page.
        if (response.totalPages > 0 && page > response.totalPages) {
          setPage(response.totalPages)
          return
        }

        setResult({
          key: queryKey,
          data: response.data ?? [],
          total: response.total ?? 0,
          totalPages: response.totalPages ?? 0,
        })
        setErrorState(null)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        const message =
          err instanceof Error ? err.message : "Something went wrong"
        setErrorState({ key: queryKey, message })
        toast.error(message)
      })

    return () => controller.abort()
  }, [queryKey, statusFilter, debouncedSearch, page])

  const refetch = () => setReloadKey((key) => key + 1)

  const handleFilterChange = (value: string) => {
    if (statusFilter === value) return
    setStatusFilter(value)
    setPage(1)
  }

  const handleSearchChange = (value: string) => {
    setSearchInput(value)
    setPage(1)
  }

  const openDeleteDialog = (product: Product) => {
    setDeleteTarget(product)
    setDeleteError(null)
  }

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return

    setDeleting(true)
    setDeleteError(null)

    try {
      const response = await apiFetch<{ message?: string }>(
        `/seller/products/${deleteTarget.id}`,
        { method: "DELETE" }
      )
      toast.success(response?.message || "Product deleted")
      setDeleteTarget(null)
      refetch()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong"
      toast.error(message)
      setDeleteError(message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <PageHeader
        title="My Products"
        description="View and manage all the products in your store."
        action={
          <Button
            render={<Link href="/dashboard/seller/products/add" />}
            nativeButton={false}
          >
            <CirclePlus aria-hidden="true" />
            Add Product
          </Button>
        }
      />

      <div className="rounded-2xl border border-border bg-card shadow-sm">
        {/* Filters and search */}
        <div className="flex flex-col gap-4 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="group"
            aria-label="Filter products by status"
            className="flex flex-wrap gap-2"
          >
            {FILTERS.map((filter) => {
              const active = statusFilter === filter.value
              return (
                <Button
                  key={filter.label}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "outline"}
                  aria-pressed={active}
                  onClick={() => handleFilterChange(filter.value)}
                >
                  {filter.label}
                </Button>
              )
            })}
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Label htmlFor="seller-product-search" className="sr-only">
              Search products
            </Label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="seller-product-search"
              type="search"
              value={searchInput}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search products..."
              className="h-10 pr-3 pl-9"
            />
          </div>
        </div>

        <Table className="min-w-[1040px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3">Product</TableHead>
              <TableHead className="px-4 py-3">Category</TableHead>
              <TableHead className="px-4 py-3">Price</TableHead>
              <TableHead className="px-4 py-3">Sales</TableHead>
              <TableHead className="px-4 py-3">Rating</TableHead>
              <TableHead className="px-4 py-3">Status</TableHead>
              <TableHead className="px-4 py-3">Created</TableHead>
              <TableHead className="px-4 py-3 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-14 rounded-md" />
                      <Skeleton className="h-4 w-36" />
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-8" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Skeleton className="h-7 w-14 rounded-full" />
                      <Skeleton className="h-7 w-12 rounded-full" />
                      <Skeleton className="h-7 w-14 rounded-full" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : error ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={8}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div
                    role="alert"
                    className="mx-auto flex max-w-sm flex-col items-center gap-3"
                  >
                    <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                      <CircleAlert className="size-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Could not load products
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {error}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={refetch}
                    >
                      Retry
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : products.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={8}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Package className="size-5" aria-hidden="true" />
                    </div>
                    <p className="font-medium text-foreground">
                      No products found
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Try changing the filter or search term, or add a new
                      product.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => {
                const hasDiscount =
                  product.discountPrice !== null &&
                  product.discountPrice !== undefined &&
                  product.discountPrice < product.price

                return (
                  <TableRow key={product.id}>
                    {/* Product */}
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                          {product.thumbnail ? (
                            <Image
                              src={product.thumbnail}
                              alt={product.name}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p
                            className="max-w-52 truncate font-medium text-foreground"
                            title={product.name}
                          >
                            {product.name}
                          </p>
                          <p className="max-w-52 truncate text-xs text-muted-foreground">
                            {product.fileType
                              ? product.fileType.toUpperCase()
                              : "Digital file"}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    {/* Category */}
                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {product.categoryName || "—"}
                    </TableCell>

                    {/* Price */}
                    <TableCell className="px-4 py-3">
                      {hasDiscount && product.discountPrice !== null ? (
                        <div className="flex flex-col">
                          <span className="font-semibold text-foreground">
                            {formatPrice(product.discountPrice)}
                          </span>
                          <span className="text-xs text-muted-foreground line-through">
                            {formatPrice(product.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="font-medium text-foreground">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </TableCell>

                    {/* Sales */}
                    <TableCell className="px-4 py-3">
                      {product.totalSales ?? 0}
                    </TableCell>

                    {/* Rating */}
                    <TableCell className="px-4 py-3">
                      {product.ratingCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-sm text-foreground">
                          <Star
                            className="size-3.5 fill-amber-400 text-amber-400"
                            aria-hidden="true"
                          />
                          {Number(product.ratingAverage).toFixed(1)}
                          <span className="text-xs text-muted-foreground">
                            ({product.ratingCount})
                          </span>
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          No ratings
                        </span>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell className="px-4 py-3 whitespace-normal">
                      <StatusBadge status={product.status} />
                      {product.status === "rejected" &&
                      product.rejectionReason ? (
                        <p
                          className="mt-1 max-w-48 truncate text-xs text-red-600"
                          title={product.rejectionReason}
                        >
                          Reason: {product.rejectionReason}
                        </p>
                      ) : null}
                    </TableCell>

                    {/* Created */}
                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {formatDate(product.createdAt)}
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => setViewTarget(product)}
                          disabled={deleting}
                          aria-label={`View ${product.name}`}
                        >
                          <Eye aria-hidden="true" />
                          View
                        </Button>

                        {product.status !== "archived" ? (
                          <Button
                            variant="outline"
                            size="xs"
                            render={
                              <Link
                                href={`/dashboard/seller/products/${product.id}/edit`}
                              />
                            }
                            nativeButton={false}
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil aria-hidden="true" />
                            Edit
                          </Button>
                        ) : null}

                        <Button
                          type="button"
                          variant="destructive"
                          size="xs"
                          onClick={() => openDeleteDialog(product)}
                          disabled={deleting}
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 aria-hidden="true" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>

        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
          disabled={loading || Boolean(error)}
        />
      </div>

      {/* View dialog */}
      <Dialog
        open={viewTarget !== null}
        onOpenChange={(open) => {
          if (!open) setViewTarget(null)
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Product details</DialogTitle>
            <DialogDescription>{viewTarget?.name}</DialogDescription>
          </DialogHeader>

          {viewTarget ? <ProductDetails product={viewTarget} /> : null}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Close
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setDeleteTarget(null)
            setDeleteError(null)
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete product</DialogTitle>
            <DialogDescription>
              Delete &quot;{deleteTarget?.name}&quot;? Products with sales are
              archived instead of deleted.
            </DialogDescription>
          </DialogHeader>

          {deleteError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span className="break-words">{deleteError}</span>
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeleteTarget(null)
                setDeleteError(null)
              }}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleDelete()}
              disabled={deleting}
            >
              {deleting ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 aria-hidden="true" />
              )}
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
