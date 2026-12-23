"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react"
import { useRouter } from "next/navigation"
import {
  Check,
  CircleAlert,
  Clock,
  LoaderCircle,
  PartyPopper,
  Send,
  Store,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { apiFetch } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type ApplicationStatus = "none" | "pending" | "approved" | "rejected"

type SellerApplication = {
  status: ApplicationStatus
  storeName?: string
  storeDescription?: string
  phone?: string
  productTypes?: string[]
  portfolioUrl?: string
  rejectionReason?: string
  submittedAt?: string
  reviewedAt?: string
}

type FieldErrors = {
  storeName?: string
  storeDescription?: string
  phone?: string
  productTypes?: string
  portfolioUrl?: string
}

const PRODUCT_TYPES = [
  "Website Templates",
  "UI Kits",
  "Source Code",
  "Graphics",
  "Illustrations",
  "E-books",
  "Presentation Templates",
  "Other",
] as const

function formatDate(value?: string | null): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function validateForm(values: {
  storeName: string
  storeDescription: string
  phone: string
  productTypes: string[]
  portfolioUrl: string
}): FieldErrors {
  const errors: FieldErrors = {}

  // Store name: 3-60 characters.
  const storeName = values.storeName.trim()
  if (!storeName) {
    errors.storeName = "Store name is required."
  } else if (storeName.length < 3) {
    errors.storeName = "Store name must be at least 3 characters."
  } else if (storeName.length > 60) {
    errors.storeName = "Store name must be 60 characters or less."
  }

  // Description: 20-1000 characters.
  const description = values.storeDescription.trim()
  if (!description) {
    errors.storeDescription = "Store description is required."
  } else if (description.length < 20) {
    errors.storeDescription =
      "Store description must be at least 20 characters."
  } else if (description.length > 1000) {
    errors.storeDescription =
      "Store description must be 1000 characters or less."
  }

  // Phone: digits, spaces and + - ( ) only, 6-20 characters.
  const phone = values.phone.trim()
  const phonePattern = /^[0-9+\-() ]+$/
  const digitCount = phone.replace(/\D/g, "").length
  if (!phone) {
    errors.phone = "Phone number is required."
  } else if (
    !phonePattern.test(phone) ||
    phone.length < 6 ||
    phone.length > 20 ||
    digitCount < 6
  ) {
    errors.phone =
      "Enter a valid phone number (6-20 characters: digits and + - ( ) only)."
  }

  // At least one product type.
  if (values.productTypes.length === 0) {
    errors.productTypes = "Select at least one product type."
  }

  // Portfolio URL is optional, but must be http/https when provided.
  const portfolio = values.portfolioUrl.trim()
  if (portfolio) {
    try {
      const url = new URL(portfolio)
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        errors.portfolioUrl = "URL must start with http:// or https://."
      }
    } catch {
      errors.portfolioUrl = "Enter a valid URL starting with http:// or https://."
    }
  }

  return errors
}

export default function BuyerBecomeSellerPage() {
  const router = useRouter()

  const [application, setApplication] = useState<SellerApplication | null>(
    null
  )
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // Form fields
  const [storeName, setStoreName] = useState("")
  const [storeDescription, setStoreDescription] = useState("")
  const [phone, setPhone] = useState("")
  const [productTypes, setProductTypes] = useState<string[]>([])
  const [portfolioUrl, setPortfolioUrl] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [navigating, setNavigating] = useState(false)

  const storeNameRef = useRef<HTMLInputElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const productTypesRef = useRef<HTMLFieldSetElement>(null)
  const portfolioRef = useRef<HTMLInputElement>(null)

  // Store the fetched application and pre-fill the form if it was rejected.
  const applyApplication = useCallback((data: SellerApplication) => {
    setApplication(data)
    setLoadError(null)

    if (data.status === "rejected") {
      setStoreName(data.storeName ?? "")
      setStoreDescription(data.storeDescription ?? "")
      setPhone(data.phone ?? "")
      setProductTypes(data.productTypes ?? [])
      setPortfolioUrl(data.portfolioUrl ?? "")
      setErrors({})
    }
  }, [])

  // Fetch the application on mount (and when retrying).
  useEffect(() => {
    let cancelled = false

    apiFetch<{ data: SellerApplication }>("/seller-applications/me")
      .then((result) => {
        if (!cancelled) applyApplication(result.data)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setLoadError(
          error instanceof Error ? error.message : "Something went wrong"
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [applyApplication, reloadKey])

  const handleRetry = () => {
    setLoading(true)
    setLoadError(null)
    setReloadKey((key) => key + 1)
  }

  // Silent refresh after submitting (no full-page loading state).
  const refreshApplication = useCallback(async () => {
    try {
      const result = await apiFetch<{ data: SellerApplication }>(
        "/seller-applications/me"
      )
      applyApplication(result.data)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      )
    }
  }, [applyApplication])

  const clearError = (field: keyof FieldErrors) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const toggleProductType = (type: string) => {
    setProductTypes((prev) =>
      prev.includes(type)
        ? prev.filter((item) => item !== type)
        : [...prev, type]
    )
    clearError("productTypes")
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const values = {
      storeName,
      storeDescription,
      phone,
      productTypes,
      portfolioUrl,
    }
    const nextErrors = validateForm(values)
    setErrors(nextErrors)

    // Focus the first field with an error.
    let firstInvalid: HTMLElement | null = null
    if (nextErrors.storeName) firstInvalid = storeNameRef.current
    else if (nextErrors.storeDescription) firstInvalid = descriptionRef.current
    else if (nextErrors.phone) firstInvalid = phoneRef.current
    else if (nextErrors.productTypes) firstInvalid = productTypesRef.current
    else if (nextErrors.portfolioUrl) firstInvalid = portfolioRef.current

    if (firstInvalid) {
      firstInvalid.focus()
      return
    }

    setSubmitting(true)

    try {
      const payload = {
        storeName: storeName.trim(),
        storeDescription: storeDescription.trim(),
        phone: phone.trim(),
        productTypes,
        portfolioUrl: portfolioUrl.trim(),
      }

      await apiFetch("/seller-applications", {
        method: "POST",
        body: JSON.stringify(payload),
      })

      toast.success("Application submitted!")

      // Show the pending card right away, then refresh from the server.
      setApplication({
        status: "pending",
        storeName: payload.storeName,
        storeDescription: payload.storeDescription,
        phone: payload.phone,
        productTypes: payload.productTypes,
        portfolioUrl: payload.portfolioUrl,
        submittedAt: new Date().toISOString(),
      })
      await refreshApplication()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoToSeller = async () => {
    if (navigating) return
    setNavigating(true)

    try {
      // Refresh the session so the new seller role is picked up.
      await authClient.getSession({
        query: { disableCookieCache: true },
      })
      router.push("/dashboard/seller")
    } catch {
      toast.error("Could not refresh your session. Please try again.")
      setNavigating(false)
    }
  }

  const header = (
    <PageHeader
      title="Become a Seller"
      description="Apply to start selling your digital products on PixelMart."
    />
  )

  // Loading skeleton
  if (loading) {
    return (
      <>
        {header}
        <div
          className="max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
          aria-busy="true"
          aria-label="Loading your application"
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-28 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-8 w-36 rounded-full" />
                <Skeleton className="h-8 w-20 rounded-full" />
                <Skeleton className="h-8 w-24 rounded-full" />
                <Skeleton className="h-8 w-24 rounded-full" />
              </div>
            </div>
            <Skeleton className="h-11 w-44 rounded-full" />
          </div>
        </div>
      </>
    )
  }

  // Load error
  if (loadError) {
    return (
      <>
        {header}
        <div
          role="alert"
          className="max-w-3xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm"
        >
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <CircleAlert className="size-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-heading text-xl font-semibold">
            Could not load your application
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{loadError}</p>
          <Button type="button" className="mt-5" onClick={handleRetry}>
            Retry
          </Button>
        </div>
      </>
    )
  }

  const status = application?.status ?? "none"

  // Pending review: no form
  if (status === "pending") {
    return (
      <>
        {header}
        <div className="max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <Clock className="size-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-semibold">
                  Application under review
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  An admin will review your application soon
                </p>
              </div>
            </div>
            <Badge
              variant="outline"
              className="border-amber-200 bg-amber-100 text-amber-800"
            >
              Pending review
            </Badge>
          </div>

          <dl className="mt-6 grid gap-4 rounded-xl bg-muted/50 p-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Store name
              </dt>
              <dd className="mt-1 text-sm font-medium break-words text-foreground">
                {application?.storeName || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Submitted
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {formatDate(application?.submittedAt)}
              </dd>
            </div>
          </dl>
        </div>
      </>
    )
  }

  // Approved: no form
  if (status === "approved") {
    return (
      <>
        {header}
        <div className="max-w-3xl rounded-2xl border border-emerald-200 bg-card p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <PartyPopper className="size-6" aria-hidden="true" />
            </div>
            <div>
              <Badge
                variant="outline"
                className="border-emerald-200 bg-emerald-100 text-emerald-800"
              >
                Approved
              </Badge>
              <h2 className="mt-3 font-heading text-2xl leading-tight font-bold">
                You are now a PixelMart seller!
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {application?.storeName
                  ? `Your store "${application.storeName}" is approved. Head to your seller dashboard to start adding products.`
                  : "Your application is approved. Head to your seller dashboard to start adding products."}
              </p>
            </div>
          </div>

          <Button
            type="button"
            size="lg"
            className="mt-6"
            onClick={() => void handleGoToSeller()}
            disabled={navigating}
          >
            {navigating ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <Store aria-hidden="true" />
            )}
            {navigating ? "Opening dashboard..." : "Go to Seller Dashboard"}
          </Button>
        </div>
      </>
    )
  }

  // "none" or "rejected": show the application form
  const descriptionCount = storeDescription.length

  return (
    <>
      {header}

      <div className="max-w-3xl space-y-6">
        {status === "rejected" ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800"
          >
            <CircleAlert
              className="mt-0.5 size-5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-semibold">Your application was rejected</h2>
              <p className="mt-1 text-sm break-words">
                {application?.rejectionReason || "No reason provided."}
              </p>
            </div>
          </div>
        ) : null}

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <h2 className="font-heading text-xl font-semibold">
            {status === "rejected"
              ? "Update and resubmit your application"
              : "Seller application"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tell buyers about your store and what you plan to sell.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {/* Store name */}
            <div className="space-y-1.5">
              <Label htmlFor="storeName">Store Name</Label>
              <Input
                ref={storeNameRef}
                id="storeName"
                name="storeName"
                placeholder="e.g. Pixel Craft Studio"
                value={storeName}
                onChange={(event) => {
                  setStoreName(event.target.value)
                  clearError("storeName")
                }}
                aria-invalid={Boolean(errors.storeName)}
                aria-describedby={
                  errors.storeName ? "storeName-error" : undefined
                }
                disabled={submitting}
                className="h-10 px-3"
              />
              {errors.storeName ? (
                <p id="storeName-error" className="text-sm text-destructive">
                  {errors.storeName}
                </p>
              ) : null}
            </div>

            {/* Store description */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="storeDescription">Store Description</Label>
                <span
                  id="storeDescription-count"
                  className={cn(
                    "text-xs tabular-nums",
                    descriptionCount > 1000
                      ? "text-destructive"
                      : "text-muted-foreground"
                  )}
                >
                  {descriptionCount}/1000
                </span>
              </div>
              <Textarea
                ref={descriptionRef}
                id="storeDescription"
                name="storeDescription"
                placeholder="Describe your store, your products and what makes you different..."
                value={storeDescription}
                onChange={(event) => {
                  setStoreDescription(event.target.value)
                  clearError("storeDescription")
                }}
                aria-invalid={Boolean(errors.storeDescription)}
                aria-describedby={
                  errors.storeDescription
                    ? "storeDescription-count storeDescription-error"
                    : "storeDescription-count"
                }
                disabled={submitting}
                className="min-h-32 px-3 py-2"
              />
              {errors.storeDescription ? (
                <p
                  id="storeDescription-error"
                  className="text-sm text-destructive"
                >
                  {errors.storeDescription}
                </p>
              ) : null}
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input
                ref={phoneRef}
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                placeholder="+1 (555) 123-4567"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value)
                  clearError("phone")
                }}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "phone-error" : undefined}
                disabled={submitting}
                className="h-10 px-3"
              />
              {errors.phone ? (
                <p id="phone-error" className="text-sm text-destructive">
                  {errors.phone}
                </p>
              ) : null}
            </div>

            {/* Product types */}
            <fieldset
              ref={productTypesRef}
              tabIndex={-1}
              aria-describedby={
                errors.productTypes ? "productTypes-error" : undefined
              }
              className="space-y-2 outline-none"
            >
              <legend className="text-sm leading-none font-medium">
                Product Types
              </legend>
              <p className="text-xs text-muted-foreground">
                Select at least one. You can choose more than one.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {PRODUCT_TYPES.map((type) => {
                  const selected = productTypes.includes(type)
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleProductType(type)}
                      disabled={submitting}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
                        selected
                          ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                          : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary"
                      )}
                    >
                      {selected ? (
                        <Check className="size-3.5" aria-hidden="true" />
                      ) : null}
                      {type}
                    </button>
                  )
                })}
              </div>
              {errors.productTypes ? (
                <p id="productTypes-error" className="text-sm text-destructive">
                  {errors.productTypes}
                </p>
              ) : null}
            </fieldset>

            {/* Portfolio URL */}
            <div className="space-y-1.5">
              <Label htmlFor="portfolioUrl">
                Portfolio URL{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Input
                ref={portfolioRef}
                id="portfolioUrl"
                name="portfolioUrl"
                type="url"
                inputMode="url"
                placeholder="https://your-portfolio.com"
                value={portfolioUrl}
                onChange={(event) => {
                  setPortfolioUrl(event.target.value)
                  clearError("portfolioUrl")
                }}
                aria-invalid={Boolean(errors.portfolioUrl)}
                aria-describedby={
                  errors.portfolioUrl
                    ? "portfolioUrl-help portfolioUrl-error"
                    : "portfolioUrl-help"
                }
                disabled={submitting}
                className="h-10 px-3"
              />
              <p
                id="portfolioUrl-help"
                className="text-xs text-muted-foreground"
              >
                Must start with http:// or https://
              </p>
              {errors.portfolioUrl ? (
                <p
                  id="portfolioUrl-error"
                  className="text-sm text-destructive"
                >
                  {errors.portfolioUrl}
                </p>
              ) : null}
            </div>

            <div className="pt-1">
              <Button
                type="submit"
                size="lg"
                className="min-w-48"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <LoaderCircle
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send aria-hidden="true" />
                    {status === "rejected"
                      ? "Resubmit Application"
                      : "Submit Application"}
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
