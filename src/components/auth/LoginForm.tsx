"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { LoaderCircle } from "lucide-react"
import { toast } from "sonner"

import { AuthCard, AuthLoading } from "@/components/auth/AuthCard"
import { GoogleButton } from "@/components/auth/GoogleButton"
import { PasswordInput } from "@/components/auth/PasswordInput"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"
import { validateEmail, validatePassword } from "@/lib/validators"

type FieldErrors = {
  email?: string
  password?: string
}

// Only allow relative paths on our own site ("/..." but not "//...").
function isSafeCallbackUrl(value: string | null): value is string {
  return Boolean(
    value &&
      value.startsWith("/") &&
      !value.startsWith("//") &&
      !value.startsWith("/\\")
  )
}

const roleHome: Record<string, string> = {
  admin: "/dashboard/admin",
  seller: "/dashboard/seller",
  buyer: "/dashboard/buyer",
}

function getRoleHome(role?: string): string {
  return roleHome[role ?? ""] ?? "/dashboard"
}

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, isPending } = authClient.useSession()

  const rawCallbackUrl =
    searchParams.get("callbackUrl") ?? searchParams.get("redirect")
  const safeCallbackUrl = isSafeCallbackUrl(rawCallbackUrl)
    ? rawCallbackUrl
    : null

  const registerHref = safeCallbackUrl
    ? `/register?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
    : "/register"

  // Google sign in goes back to the protected page, or the role dashboard.
  const googleCallbackURL = safeCallbackUrl ?? "/dashboard"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  // Already signed in? Return to the protected page they came from, or their dashboard.
  useEffect(() => {
    if (!isPending && session && !isSubmitting) {
      const role = (
        session.user as unknown as { role?: string } | undefined
      )?.role
      router.replace(safeCallbackUrl ?? getRoleHome(role))
    }
  }, [isPending, session, isSubmitting, router, safeCallbackUrl])

  const clearError = (field: keyof FieldErrors) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors: FieldErrors = {}

    const emailError = validateEmail(email)
    if (emailError) nextErrors.email = emailError

    const passwordError = validatePassword(password)
    if (passwordError) nextErrors.password = passwordError

    setErrors(nextErrors)

    // Focus the first field that has an error.
    let firstInvalid: HTMLElement | null = null
    if (nextErrors.email) firstInvalid = emailRef.current
    else if (nextErrors.password) firstInvalid = passwordRef.current

    if (firstInvalid) {
      firstInvalid.focus()
      return
    }

    setIsSubmitting(true)

    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      })

      if (error) {
        toast.error(error.message || "Invalid email or password.")
        setIsSubmitting(false)
        return
      }

      toast.success("Welcome back!")

      // Guests who clicked "Buy" return to the product page; otherwise their
      // role dashboard.
      const role = (data?.user as { role?: string } | undefined)?.role
      const destination = safeCallbackUrl ?? getRoleHome(role)
      // Keep the loading state on while the refreshed page navigates.
      window.location.replace(destination)
    } catch {
      toast.error("Something went wrong. Please try again.")
      setIsSubmitting(false)
    }
  }

  // While the session is loading or redirecting, never show the form.
  if (isPending || session) {
    return (
      <AuthLoading
        message={session ? "Redirecting..." : "Checking your session..."}
      />
    )
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Login to your PixelMart account to continue."
      footer={
        <>
          New to PixelMart?{" "}
          <Link
            href={registerHref}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Register
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            ref={emailRef}
            id="email"
            name="email"
            type="email"
            inputMode="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              clearError("email")
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            disabled={isSubmitting}
            className="h-10 px-3"
          />
          {errors.email ? (
            <p id="email-error" className="text-sm text-destructive">
              {errors.email}
            </p>
          ) : null}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            ref={passwordRef}
            id="password"
            name="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              clearError("password")
            }}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
            disabled={isSubmitting}
          />
          {errors.password ? (
            <p id="password-error" className="text-sm text-destructive">
              {errors.password}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="animate-spin" aria-hidden="true" />
              Logging in...
            </>
          ) : (
            "Login"
          )}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
        or
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
      </div>

      <GoogleButton
        callbackURL={googleCallbackURL}
        disabled={isSubmitting}
      />
    </AuthCard>
  )
}
