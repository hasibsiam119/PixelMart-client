"use client"

import { useCallback, useEffect, useState } from "react"

import { apiFetch } from "@/lib/api"

/** Load a dashboard overview endpoint and expose loading, error and reload. */
export function useOverview<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [settledKey, setSettledKey] = useState<string | null>(null)

  const requestKey = `${path}|${reloadKey}`

  useEffect(() => {
    let active = true

    apiFetch<{ data: T }>(path)
      .then((response) => {
        if (!active) return
        setData(response.data)
        setError(null)
        setSettledKey(requestKey)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof Error ? err.message : "Something went wrong")
        setSettledKey(requestKey)
      })

    return () => {
      active = false
    }
  }, [path, requestKey])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])
  const loading = settledKey !== requestKey

  return { data, loading, error, reload }
}
