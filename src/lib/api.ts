import { authClient } from "@/lib/auth-client"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

// Cache the JWT in memory for 10 minutes (never in localStorage).
const TOKEN_TTL = 10 * 60 * 1000
let cachedToken: string | null = null
let tokenExpiresAt = 0

/** Error with the HTTP status, so pages can handle cases like 409. */
export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

/** Get a fresh JWT from better-auth and cache it. */
async function getToken(forceRefresh = false): Promise<string | null> {
  const now = Date.now()

  if (!forceRefresh && cachedToken && now < tokenExpiresAt) {
    return cachedToken
  }

  try {
    const { data } = await authClient.token()
    const token = data?.token ?? null

    if (token) {
      cachedToken = token
      tokenExpiresAt = Date.now() + TOKEN_TTL
    } else {
      cachedToken = null
      tokenExpiresAt = 0
    }

    return token
  } catch {
    cachedToken = null
    tokenExpiresAt = 0
    return null
  }
}

/** Public access to the cached Better Auth JWT for same-origin routes. */
export async function getAuthToken(forceRefresh = false): Promise<string | null> {
  return getToken(forceRefresh)
}

/** Send a request with the bearer token and JSON headers. */
function sendRequest(path: string, options: RequestInit, token: string) {
  const headers = new Headers(options.headers)
  headers.set("Authorization", `Bearer ${token}`)
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  const init: RequestInit = { ...options, headers }
  // Only send a body when one was provided.
  if (options.body === undefined || options.body === null) {
    delete init.body
  }

  return fetch(`${API_URL}${path}`, init)
}

/** Read JSON safely (empty or non-JSON responses become null). */
async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function getErrorMessage(payload: unknown): string {
  if (
    payload &&
    typeof payload === "object" &&
    "message" in payload &&
    typeof (payload as { message?: unknown }).message === "string" &&
    (payload as { message: string }).message.trim()
  ) {
    return (payload as { message: string }).message
  }

  return "Something went wrong"
}

/** Public API request (no token) for endpoints like products and reviews. */
export async function publicFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers)
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  const init: RequestInit = { ...options, headers }
  if (options.body === undefined || options.body === null) {
    delete init.body
  }

  const response = await fetch(`${API_URL}${path}`, init)
  const payload = await readJson(response)

  if (!response.ok) {
    throw new ApiError(getErrorMessage(payload), response.status)
  }

  return payload as T
}

/**
 * Fetch wrapper for the PixelMart API.
 * Adds the JWT, parses JSON, and retries once with a fresh token on 401.
 */
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getToken()
  if (!token) throw new Error("Please log in again")

  let response = await sendRequest(path, options, token)

  // Token may be expired: clear cache, get a new one and retry only once.
  if (response.status === 401) {
    cachedToken = null
    tokenExpiresAt = 0

    const freshToken = await getToken(true)
    if (!freshToken) throw new Error("Please log in again")

    response = await sendRequest(path, options, freshToken)
  }

  const payload = await readJson(response)

  if (!response.ok) {
    throw new ApiError(getErrorMessage(payload), response.status)
  }

  return payload as T
}
