import { auth } from "@/lib/auth"

/**
 * Resolve the signed-in user from the Better Auth session cookie or a bearer
 * JWT. Used by same-origin Next.js API routes so raw client requests can be
 * authenticated just like requests to the Express API.
 */
export async function getAuthenticatedUserId(
  request: Request
): Promise<string | null> {
  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (session?.user?.id) return session.user.id
  } catch {
    // Invalid or expired session cookie: try the bearer token below.
  }

  const authorization = request.headers.get("authorization")
  if (!authorization) return null

  const [scheme, token] = authorization.split(" ")
  if (scheme?.toLowerCase() !== "bearer" || !token) return null

  try {
    const result = await auth.api.verifyJWT({ body: { token } })
    return result?.payload?.sub ?? null
  } catch {
    return null
  }
}
