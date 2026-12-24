"use client"

import { useEffect, useState } from "react"

import { publicFetch } from "@/lib/api"
import type { PageResult, ProductListItem } from "@/types/product"

export const SELLER_PRODUCTS_LIMIT = 9

/** Paginated approved products for a seller, sorted and reloadable. */
export function useSellerProducts(
  sellerId: string,
  sort: string,
  page: number,
  onLoaded?: (total: number) => void
) {
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${sellerId}|${sort}|${page}|${reloadKey}`

  const [resultState, setResultState] = useState<{
    key: string
    result: PageResult<ProductListItem>
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const result = resultState?.key === requestKey ? resultState.result : null
  const error = errorState?.key === requestKey ? errorState.message : null
  const loading = !result && error === null

  useEffect(() => {
    let active = true
    const params = new URLSearchParams({
      seller: sellerId,
      sort,
      page: String(page),
      limit: String(SELLER_PRODUCTS_LIMIT),
    })

    publicFetch<PageResult<ProductListItem>>(`/products?${params.toString()}`)
      .then((response) => {
        if (!active) return
        setResultState({ key: requestKey, result: response })
        setErrorState(null)
        onLoaded?.(response.total ?? 0)
      })
      .catch((err: unknown) => {
        if (!active) return
        setErrorState({
          key: requestKey,
          message: err instanceof Error ? err.message : "Something went wrong",
        })
      })

    return () => {
      active = false
    }
  }, [sellerId, sort, page, requestKey, onLoaded])

  const reload = () => setReloadKey((key) => key + 1)

  return { result, loading, error, reload }
}
