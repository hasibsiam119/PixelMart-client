"use client"

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react"
import Image from "next/image"
import { CircleAlert, LoaderCircle, Save, UserRound } from "lucide-react"
import { toast } from "sonner"

import {
  resolveDashboardRole,
  roleBadgeClasses,
  roleLabels,
} from "@/components/dashboard/navConfig"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { apiFetch } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { uploadImage } from "@/lib/uploadImage"
import { cn } from "@/lib/utils"

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"]
const MAX_IMAGE_SIZE = 4 * 1024 * 1024 // 4 MB

type Profile = {
  id: string
  name: string
  email: string
  image?: string | null
  phone?: string | null
  bio?: string | null
  role?: string
  status?: string
  createdAt?: string
}

type FieldErrors = {
  name?: string
  phone?: string
  bio?: string
  image?: string
}

function getExtension(fileName: string): string {
  if (!fileName.includes(".")) return ""
  return fileName.split(".").pop()?.toLowerCase() ?? ""
}

function validateImageFile(file: File): string {
  const extension = getExtension(file.name)
  const typeOk =
    ALLOWED_IMAGE_TYPES.includes(file.type) ||
    ALLOWED_IMAGE_EXTENSIONS.includes(extension)

  if (!typeOk) return "Use a JPG, PNG or WebP image."
  if (file.size > MAX_IMAGE_SIZE) return "Image must be 4 MB or smaller."
  return ""
}

/** Shared profile editor for buyers, sellers and admins. */
export function ProfileForm() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [profile, setProfile] = useState<Profile | null>(null)

  // Editable fields
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [bio, setBio] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState("")

  const [errors, setErrors] = useState<FieldErrors>({})
  const [saving, setSaving] = useState(false)
  const [stage, setStage] = useState("")

  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const bioRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    let cancelled = false

    apiFetch<{ data: Profile }>("/users/me")
      .then((result) => {
        if (cancelled) return
        const data = result.data

        setProfile(data)
        setName(data.name ?? "")
        setPhone(data.phone ?? "")
        setBio(data.bio ?? "")
        setImagePreview(data.image ?? "")
        setImageFile(null)
        setError(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : "Something went wrong")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const handleRetry = () => {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }

  const clearError = (field: keyof FieldErrors) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    const message = validateImageFile(file)
    if (message) {
      setErrors((prev) => ({ ...prev, image: message }))
      return
    }

    if (imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview)
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    clearError("image")
  }

  const keepCurrentImage = () => {
    if (imageFile && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview)
    }
    setImageFile(null)
    setImagePreview(profile?.image ?? "")
    clearError("image")
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return

    const nextErrors: FieldErrors = {}

    const cleanName = name.trim()
    if (cleanName.length < 2 || cleanName.length > 80) {
      nextErrors.name = "Name must be 2-80 characters."
    }

    const cleanPhone = phone.trim()
    if (cleanPhone) {
      const phonePattern = /^[0-9+\-() ]+$/
      const digitCount = cleanPhone.replace(/\D/g, "").length
      if (
        !phonePattern.test(cleanPhone) ||
        cleanPhone.length < 6 ||
        cleanPhone.length > 20 ||
        digitCount < 6
      ) {
        nextErrors.phone =
          "Enter a valid phone number (6-20 characters: digits and + - ( ) only)."
      }
    }

    const cleanBio = bio.trim()
    if (cleanBio.length > 500) {
      nextErrors.bio = "Bio must be at most 500 characters."
    }

    setErrors(nextErrors)

    // Focus the first field with an error.
    let firstInvalid: HTMLElement | null = null
    if (nextErrors.name) firstInvalid = nameRef.current
    else if (nextErrors.phone) firstInvalid = phoneRef.current
    else if (nextErrors.bio) firstInvalid = bioRef.current
    else if (nextErrors.image)
      firstInvalid = document.getElementById("profile-image-input")

    if (firstInvalid) {
      firstInvalid.focus()
      return
    }

    setSaving(true)

    try {
      let imageUrl = profile?.image ?? ""

      // Only upload when a new image was chosen; otherwise keep the old one.
      if (imageFile) {
        setStage("Uploading image...")
        imageUrl = await uploadImage(imageFile)
      }

      setStage("Saving...")

      // Never send role or status: only these four fields are editable.
      const result = await apiFetch<{ message?: string; data?: Profile }>(
        "/users/me",
        {
          method: "PATCH",
          body: JSON.stringify({
            name: cleanName,
            image: imageUrl,
            phone: cleanPhone,
            bio: cleanBio,
          }),
        }
      )

      const updated = result.data

      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview)
      }

      setImageFile(null)
      setImagePreview(updated?.image ?? imageUrl)

      if (updated) {
        setProfile(updated)
        setName(updated.name ?? cleanName)
        setPhone(updated.phone ?? "")
        setBio(updated.bio ?? "")
      }

      toast.success(result.message || "Profile updated")

      // Refresh the session so the navbar name and avatar update.
      try {
        await authClient.getSession({
          query: { disableCookieCache: true },
        })
      } catch {
        // The profile is already saved; a session refresh failure is not fatal.
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong"
      )
    } finally {
      setSaving(false)
      setStage("")
    }
  }

  if (loading) {
    return (
      <div
        className="max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
        aria-busy="true"
        aria-label="Loading profile"
      >
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Skeleton className="size-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-56" />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-32 rounded-full" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-28 w-full" />
          </div>
          <Skeleton className="h-11 w-40 rounded-full" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        role="alert"
        className="max-w-3xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm"
      >
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <CircleAlert className="size-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-heading text-xl font-semibold">
          Could not load your profile
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <Button type="button" className="mt-5" onClick={handleRetry}>
          Retry
        </Button>
      </div>
    )
  }

  if (!profile) return null

  const role = resolveDashboardRole(profile.role)
  const accountStatus = profile.status || "active"
  const statusLabel =
    accountStatus.charAt(0).toUpperCase() + accountStatus.slice(1)
  const initial = (profile.name || "P").charAt(0).toUpperCase()
  const bioCount = bio.length

  return (
    <div className="max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Profile image */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="relative size-20 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
            {imagePreview ? (
              <Image
                src={imagePreview}
                alt="Profile image preview"
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center bg-primary/10 text-2xl font-semibold text-primary">
                {initial || (
                  <UserRound className="size-8" aria-hidden="true" />
                )}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="profile-image-input">Profile Image</Label>
            <p id="profile-image-help" className="text-xs text-muted-foreground">
              JPG, PNG or WebP, up to 4 MB. Leave empty to keep your current
              image.
            </p>
            <Input
              id="profile-image-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              aria-invalid={Boolean(errors.image)}
              aria-describedby={
                errors.image
                  ? "profile-image-help profile-image-error"
                  : "profile-image-help"
              }
              disabled={saving}
              className="h-10 cursor-pointer file:mr-3 file:rounded-full file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary"
            />
            {errors.image ? (
              <p id="profile-image-error" className="text-sm text-destructive">
                {errors.image}
              </p>
            ) : null}
            {imageFile && profile.image ? (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={keepCurrentImage}
                disabled={saving}
              >
                Keep current image instead
              </Button>
            ) : null}
          </div>
        </div>

        {/* Account fields */}
        <div className="grid gap-5 sm:grid-cols-2">
          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Name</Label>
            <Input
              ref={nameRef}
              id="profile-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                clearError("name")
              }}
              placeholder="Your full name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={
                errors.name ? "profile-name-error" : undefined
              }
              disabled={saving}
              className="h-10 px-3"
            />
            {errors.name ? (
              <p id="profile-name-error" className="text-sm text-destructive">
                {errors.name}
              </p>
            ) : null}
          </div>

          {/* Email (read-only) */}
          <div className="space-y-1.5">
            <Label htmlFor="profile-email">Email</Label>
            <Input
              id="profile-email"
              value={profile.email ?? ""}
              readOnly
              aria-readonly="true"
              className="h-10 bg-muted/50 px-3 text-muted-foreground"
            />
            <p className="text-xs text-muted-foreground">
              Email cannot be changed.
            </p>
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <Label htmlFor="profile-phone">
              Phone{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>
            <Input
              ref={phoneRef}
              id="profile-phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value)
                clearError("phone")
              }}
              placeholder="+1 (555) 123-4567"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone ? "profile-phone-error" : undefined
              }
              disabled={saving}
              className="h-10 px-3"
            />
            {errors.phone ? (
              <p id="profile-phone-error" className="text-sm text-destructive">
                {errors.phone}
              </p>
            ) : null}
          </div>

          {/* Role + account status (read-only badges) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="text-sm leading-none font-medium">Role</span>
              <div>
                <Badge className={cn(roleBadgeClasses[role])}>
                  {roleLabels[role]}
                </Badge>
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-sm leading-none font-medium">
                Account Status
              </span>
              <div>
                <Badge
                  variant="outline"
                  className={cn(
                    "font-medium",
                    accountStatus === "blocked"
                      ? "border-red-200 bg-red-100 text-red-800"
                      : "border-emerald-200 bg-emerald-100 text-emerald-800"
                  )}
                >
                  {statusLabel}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="profile-bio">
              Bio{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>
            <span
              id="profile-bio-count"
              className={cn(
                "text-xs tabular-nums",
                bioCount > 500 ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {bioCount}/500
            </span>
          </div>
          <Textarea
            ref={bioRef}
            id="profile-bio"
            value={bio}
            onChange={(event) => {
              setBio(event.target.value)
              clearError("bio")
            }}
            placeholder="Tell us a little about yourself..."
            aria-invalid={Boolean(errors.bio)}
            aria-describedby={
              errors.bio ? "profile-bio-count profile-bio-error" : "profile-bio-count"
            }
            disabled={saving}
            className="min-h-28 px-3 py-2"
          />
          {errors.bio ? (
            <p id="profile-bio-error" className="text-sm text-destructive">
              {errors.bio}
            </p>
          ) : null}
        </div>

        {/* Save */}
        <div className="border-t border-border pt-6">
          <Button type="submit" size="lg" className="min-w-44" disabled={saving}>
            {saving ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <Save aria-hidden="true" />
            )}
            {saving ? stage || "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  )
}
