"use client"

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ImagePlus, LoaderCircle } from "lucide-react"
import { toast } from "sonner"

import { AuthCard, AuthLoading } from "@/components/auth/AuthCard"
import { GoogleButton } from "@/components/auth/GoogleButton"
import { PasswordInput } from "@/components/auth/PasswordInput"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"
import { uploadImage } from "@/lib/uploadImage"
import { validateEmail, validateName, validatePassword } from "@/lib/validators"

const MAX_PHOTO_SIZE = 4 * 1024 * 1024 // 4 MB
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"]

type PhotoMode = "upload" | "link"

type FieldErrors = {
  name?: string
  email?: string
  photo?: string
  password?: string
  confirmPassword?: string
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

// Accept only direct http(s) image links.
function validatePhotoLink(value: string): string {
  const link = value.trim()

  if (!link) return "Please add a link to your profile photo."

  try {
    const url = new URL(link)
    if (url.protocol === "http:" || url.protocol === "https:") return ""
  } catch {
    // Invalid URLs fall through to the error below.
  }

  return "Please enter a valid image URL starting with http:// or https://."
}

export function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, isPending } = authClient.useSession()

  const rawCallbackUrl =
    searchParams.get("callbackUrl") ?? searchParams.get("redirect")
  const safeCallbackUrl = isSafeCallbackUrl(rawCallbackUrl)
    ? rawCallbackUrl
    : null

  // After sign up, return to the page they came from if there is a safe
  // callback, otherwise go to the home page.
  const redirectTarget = safeCallbackUrl ?? "/"
  const loginHref = safeCallbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(safeCallbackUrl)}`
    : "/login"

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [photoMode, setPhotoMode] = useState<PhotoMode>("upload")
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoLink, setPhotoLink] = useState("")
  const [previewUrl, setPreviewUrl] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const photoFileRef = useRef<HTMLInputElement>(null)
  const photoLinkRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const confirmPasswordRef = useRef<HTMLInputElement>(null)

  // Free the blob URL whenever the preview changes or the form unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  // Already signed in? Go back to the page they were trying to reach.
  useEffect(() => {
    if (!isPending && session && !isSubmitting) {
      router.replace(redirectTarget)
    }
  }, [isPending, session, isSubmitting, router, redirectTarget])

  const clearError = (field: keyof FieldErrors) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const switchPhotoMode = (mode: PhotoMode) => {
    if (mode === photoMode) return

    setPhotoMode(mode)
    clearError("photo")

    // Reset the mode we are leaving so old data is not submitted by mistake.
    if (mode === "link") {
      setPhotoFile(null)
      setPreviewUrl("")
      if (photoFileRef.current) photoFileRef.current.value = ""
    } else {
      setPhotoLink("")
    }
  }

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      setPhotoFile(null)
      setPreviewUrl("")
      return
    }

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      setPhotoFile(null)
      setPreviewUrl("")
      setErrors((prev) => ({
        ...prev,
        photo: "Only JPG, PNG and WebP images are allowed.",
      }))
      event.target.value = ""
      return
    }

    if (file.size === 0) {
      setPhotoFile(null)
      setPreviewUrl("")
      setErrors((prev) => ({ ...prev, photo: "The selected image is empty." }))
      event.target.value = ""
      return
    }

    if (file.size > MAX_PHOTO_SIZE) {
      setPhotoFile(null)
      setPreviewUrl("")
      setErrors((prev) => ({
        ...prev,
        photo: "Image must be 4 MB or smaller.",
      }))
      event.target.value = ""
      return
    }

    setPhotoFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    clearError("photo")
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const nextErrors: FieldErrors = {}

    const nameError = validateName(name)
    if (nameError) nextErrors.name = nameError

    const emailError = validateEmail(email)
    if (emailError) nextErrors.email = emailError

    if (photoMode === "upload") {
      if (!photoFile) {
        // Keep a more specific picker error (type/size) if there is one.
        nextErrors.photo = errors.photo || "Please choose a profile photo."
      }
    } else {
      const linkError = validatePhotoLink(photoLink)
      if (linkError) nextErrors.photo = linkError
    }

    const passwordError = validatePassword(password)
    if (passwordError) nextErrors.password = passwordError

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password."
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match."
    }

    setErrors(nextErrors)

    // Focus the first field that has an error.
    let firstInvalid: HTMLElement | null = null
    if (nextErrors.name) firstInvalid = nameRef.current
    else if (nextErrors.email) firstInvalid = emailRef.current
    else if (nextErrors.photo) {
      firstInvalid =
        photoMode === "upload" ? photoFileRef.current : photoLinkRef.current
    } else if (nextErrors.password) firstInvalid = passwordRef.current
    else if (nextErrors.confirmPassword)
      firstInvalid = confirmPasswordRef.current

    if (firstInvalid) {
      firstInvalid.focus()
      return
    }

    setIsSubmitting(true)

    try {
      const usesUploadedPhoto = photoMode === "upload" && Boolean(photoFile)
      const imageUrl = photoMode === "link" ? photoLink.trim() : ""

      // The upload route requires an authenticated session, so create the
      // account first, then upload and attach the chosen profile photo.
      const signUpData = {
        name: name.trim(),
        email: email.trim(),
        password,
        role: "buyer",
        ...(usesUploadedPhoto ? {} : { image: imageUrl }),
      }
      const { error } = await authClient.signUp.email(signUpData)

      if (error) {
        toast.error(
          error.message || "Could not create your account. Please try again."
        )
        setIsSubmitting(false)
        return
      }

      let photoUploadFailed = false
      if (usesUploadedPhoto && photoFile) {
        try {
          const uploadedUrl = await uploadImage(photoFile)
          const { error: updateError } = await authClient.updateUser({
            image: uploadedUrl,
          })
          if (updateError) {
            throw new Error(
              updateError.message || "Could not save your profile photo."
            )
          }
        } catch (uploadError) {
          photoUploadFailed = true
          toast.warning(
            "Account created, but your profile photo could not be uploaded.",
            {
              description:
                uploadError instanceof Error
                  ? `${uploadError.message} You can add it later from Profile.`
                  : "You can add it later from Profile.",
            }
          )
        }
      }

      if (!photoUploadFailed) {
        toast.success("Account created successfully! Welcome to PixelMart.")
      }
      // Keep the loading state on while the refreshed page navigates.
      window.location.replace(redirectTarget)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while creating your account."
      toast.error(message)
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
      title="Create your account"
      subtitle="Join PixelMart and start buying or selling digital products."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={loginHref}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Name */}
        <div className="space-y-1.5">
          <Label htmlFor="name">Name</Label>
          <Input
            ref={nameRef}
            id="name"
            name="name"
            type="text"
            placeholder="Your full name"
            autoComplete="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              clearError("name")
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            disabled={isSubmitting}
            className="h-10 px-3"
          />
          {errors.name ? (
            <p id="name-error" className="text-sm text-destructive">
              {errors.name}
            </p>
          ) : null}
        </div>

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

        {/* Profile Photo */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor={photoMode === "upload" ? "photo-file" : "photo-link"}>
              Profile Photo
            </Label>
            <div
              role="group"
              aria-label="Choose how to add your profile photo"
              className="flex items-center gap-1"
            >
              <Button
                type="button"
                size="xs"
                variant={photoMode === "upload" ? "default" : "outline"}
                aria-pressed={photoMode === "upload"}
                onClick={() => switchPhotoMode("upload")}
                disabled={isSubmitting}
              >
                Upload image
              </Button>
              <Button
                type="button"
                size="xs"
                variant={photoMode === "link" ? "default" : "outline"}
                aria-pressed={photoMode === "link"}
                onClick={() => switchPhotoMode("link")}
                disabled={isSubmitting}
              >
                Use image link
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
              {photoMode === "upload" && previewUrl ? (
                <Image
                  src={previewUrl}
                  alt="Profile photo preview"
                  width={56}
                  height={56}
                  unoptimized
                  className="size-full object-cover"
                />
              ) : (
                <ImagePlus
                  className="size-5 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              {photoMode === "upload" ? (
                <Input
                  ref={photoFileRef}
                  id="photo-file"
                  name="photoFile"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  aria-invalid={Boolean(errors.photo)}
                  aria-describedby={errors.photo ? "photo-error" : "photo-hint"}
                  disabled={isSubmitting}
                  className="h-10 cursor-pointer px-2.5 py-1.5 text-sm file:mr-2 file:rounded-full file:bg-secondary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-secondary-foreground hover:file:bg-secondary/80"
                />
              ) : (
                <Input
                  ref={photoLinkRef}
                  id="photo-link"
                  name="photoLink"
                  type="url"
                  inputMode="url"
                  placeholder="https://example.com/photo.jpg"
                  autoComplete="url"
                  value={photoLink}
                  onChange={(event) => {
                    setPhotoLink(event.target.value)
                    clearError("photo")
                  }}
                  aria-invalid={Boolean(errors.photo)}
                  aria-describedby={errors.photo ? "photo-error" : "photo-hint"}
                  disabled={isSubmitting}
                  className="h-10 px-3"
                />
              )}
            </div>
          </div>

          {errors.photo ? (
            <p id="photo-error" className="text-sm text-destructive">
              {errors.photo}
            </p>
          ) : (
            <p id="photo-hint" className="text-xs text-muted-foreground">
              {photoMode === "upload"
                ? "JPG, PNG or WebP. Max 4 MB."
                : "Paste a direct image link starting with http:// or https://."}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            ref={passwordRef}
            id="password"
            name="password"
            placeholder="Create a password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              clearError("password")
            }}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "password-error" : "password-hint"
            }
            disabled={isSubmitting}
          />
          {errors.password ? (
            <p id="password-error" className="text-sm text-destructive">
              {errors.password}
            </p>
          ) : (
            <p id="password-hint" className="text-xs text-muted-foreground">
              At least 6 characters, with one uppercase and one lowercase letter.
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <PasswordInput
            ref={confirmPasswordRef}
            id="confirmPassword"
            name="confirmPassword"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value)
              clearError("confirmPassword")
            }}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword ? "confirm-password-error" : undefined
            }
            disabled={isSubmitting}
          />
          {errors.confirmPassword ? (
            <p id="confirm-password-error" className="text-sm text-destructive">
              {errors.confirmPassword}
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
              Creating account...
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
        or
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
      </div>

      <GoogleButton
        callbackURL={redirectTarget}
        disabled={isSubmitting}
      />
    </AuthCard>
  )
}
