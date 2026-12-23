"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  CircleAlert,
  Download,
  ImageIcon,
  LoaderCircle,
  RefreshCw,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { Pagination } from "@/components/dashboard/Pagination"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { apiFetch, publicFetch } from "@/lib/api"
import { formatDate, formatFileSize } from "@/lib/format"
import type { PageResult, ProductDetailData } from "@/types/product"

const PAGE_SIZE = 9

type DownloadItem = {
  orderId: string
  productId: string
  name: string
  thumbnail: string
  fileType: string
  fileSize: number | null
  purchasedAt: string
  lastDownloadedAt?: string | null
  downloadCount?: number
}

type DownloadItemWithCategory = DownloadItem & {
  categoryName: string | null
}

type DownloadAccess = {
  url: string
  expiresIn: number
  fileName: string
  productId: string
  fileType: string
  fileSize: number | null
}

function triggerDownload(url: string, fileName: string) {
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  link.rel = "noopener"
  document.body.appendChild(link)
  link.click()
  link.remove()
}

function DownloadCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <Skeleton className="h-40 w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-5 w-24 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-10 w-full rounded-full" />
      </div>
    </div>
  )
}

export default function BuyerDownloadsPage() {
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const queryKey = `${page}|${reloadKey}`

  const [resultState, setResultState] = useState<{
    key: string
    items: DownloadItemWithCategory[]
    total: number
    totalPages: number
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasResult = resultState?.key === queryKey
  const items = hasResult ? resultState.items : []
  const total = hasResult ? resultState.total : 0
  const totalPages = hasResult ? resultState.totalPages : 0
  const error = errorState?.key === queryKey ? errorState.message : null
  const loading = !hasResult && error === null

  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      const response = await apiFetch<PageResult<DownloadItem>>(
        `/downloads?page=${page}&limit=${PAGE_SIZE}`
      )

      if (cancelled) return

      if (response.totalPages > 0 && page > response.totalPages) {
        setPage(response.totalPages)
        return
      }

      const rows = response.data ?? []
      // Category is not part of /downloads, so read it from the public product.
      const categories = await Promise.all(
        rows.map((item) =>
          publicFetch<{ data: ProductDetailData }>(
            `/products/${encodeURIComponent(item.productId)}`
          )
            .then((product) => product.data.categoryName ?? null)
            .catch(() => null)
        )
      )

      if (cancelled) return

      setResultState({
        key: queryKey,
        items: rows.map((item, index) => ({
          ...item,
          categoryName: categories[index],
        })),
        total: response.total ?? 0,
        totalPages: response.totalPages ?? 0,
      })
      setErrorState(null)
    }

    load().catch((err: unknown) => {
      if (cancelled) return
      setErrorState({
        key: queryKey,
        message: err instanceof Error ? err.message : "Something went wrong",
      })
    })

    return () => {
      cancelled = true
    }
  }, [page, queryKey])

  const handleDownload = async (item: DownloadItemWithCategory) => {
    if (downloadingId) return
    setDownloadingId(item.productId)

    try {
      const response = await apiFetch<{ data: DownloadAccess }>(
        `/downloads/${encodeURIComponent(item.productId)}`,
        { method: "POST" }
      )
      triggerDownload(response.data.url, response.data.fileName)
      toast.success(`Download started: ${response.data.fileName}`)
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Could not prepare your download."
      )
    } finally {
      setDownloadingId(null)
    }
  }

  const refresh = () => setReloadKey((key) => key + 1)

  return (
    <>
      <PageHeader
        title="Downloads"
        description="Access and download the products you have purchased."
        action={
          <Button
            type="button"
            variant="outline"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshCw aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <DownloadCardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-12 text-center shadow-sm"
        >
          <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert className="size-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-medium text-foreground">
              Could not load downloads
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={refresh}>
            Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-12 text-center shadow-sm">
          <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Download className="size-5" aria-hidden="true" />
          </div>
          <p className="font-medium text-foreground">No downloads yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Products you purchase will appear here once your payment is
            confirmed.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2"
            render={<Link href="/explore" />}
            nativeButton={false}
          >
            Explore Products
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => {
              const isDownloading = downloadingId === item.productId

              return (
                <article
                  key={`${item.orderId}-${item.productId}`}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                >
                  <div className="relative h-40 w-full border-b border-border bg-muted">
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail}
                        alt={item.name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-muted-foreground">
                        <ImageIcon className="size-8" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div>
                      <Link
                        href={`/products/${encodeURIComponent(item.productId)}`}
                        className="line-clamp-2 font-semibold text-foreground hover:text-primary"
                        title={item.name}
                      >
                        {item.name}
                      </Link>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">
                          {item.categoryName ?? "Uncategorized"}
                        </Badge>
                        <Badge variant="outline">
                          {item.fileType
                            ? item.fileType.toUpperCase()
                            : "FILE"}
                        </Badge>
                      </div>
                    </div>

                    <dl className="space-y-1.5 text-sm">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">File size</dt>
                        <dd className="font-medium text-foreground">
                          {item.fileSize
                            ? formatFileSize(item.fileSize)
                            : "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">
                          Purchase date
                        </dt>
                        <dd className="font-medium text-foreground">
                          {formatDate(item.purchasedAt)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Order ID</dt>
                        <dd
                          className="max-w-36 truncate font-mono text-xs font-medium text-foreground"
                          title={item.orderId}
                        >
                          #{item.orderId}
                        </dd>
                      </div>
                    </dl>

                    <Button
                      type="button"
                      className="mt-auto w-full"
                      onClick={() => void handleDownload(item)}
                      disabled={Boolean(downloadingId)}
                    >
                      {isDownloading ? (
                        <>
                          <LoaderCircle
                            className="animate-spin"
                            aria-hidden="true"
                          />
                          Preparing Download...
                        </>
                      ) : (
                        <>
                          <Download aria-hidden="true" />
                          Download
                        </>
                      )}
                    </Button>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card shadow-sm [&>div]:border-t-0">
            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              onPageChange={setPage}
              disabled={loading || Boolean(error)}
            />
          </div>
        </>
      )}
    </>
  )
}
