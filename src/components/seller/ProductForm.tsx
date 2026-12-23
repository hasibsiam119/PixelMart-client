"use client"

import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Image from "next/image"
import {
  CircleAlert,
  Info,
  LoaderCircle,
  Upload,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { apiFetch } from "@/lib/api"
import { formatFileSize, formatPrice } from "@/lib/format"
import { supabase } from "@/lib/supabase"
import { uploadImage } from "@/lib/uploadImage"
import { cn } from "@/lib/utils"
import type { Category, Product } from "@/types/product"

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"]
const MAX_IMAGE_SIZE = 4 * 1024 * 1024 // 4 MB

const ALLOWED_FILE_EXTENSIONS = [
  "zip",
  "rar",
  "7z",
  "pdf",
  "epub",
  "psd",
  "ai",
  "fig",
  "sketch",
  "pptx",
  "xd",
]
const MAX_PRODUCT_FILE_SIZE = 50 * 1024 * 1024 // 50 MB

type PreviewItem = {
  id: string
  /** Existing image URL (edit mode). */
  url?: string
  /** Newly chosen file waiting to be uploaded. */
  file?: File
  /** What we show in the preview box (URL or blob URL). */
  preview: string
}

type FormErrors = {
  name?: string
  category?: string
  shortDescription?: string
  fullDescription?: string
  thumbnail?: string
  previewImages?: string
  productFile?: string
  price?: string
  discountPrice?: string
  tags?: string
}

type ProductFormProps = {
  mode: "add" | "edit"
  /** Existing product when editing. */
  initial?: Product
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

function validateProductFile(file: File): string {
  const extension = getExtension(file.name)

  if (!ALLOWED_FILE_EXTENSIONS.includes(extension)) {
    return `Allowed file types: ${ALLOWED_FILE_EXTENSIONS.join(", ")}`
  }
  if (file.size <= 0) return "The selected file is empty."
  if (file.size > MAX_PRODUCT_FILE_SIZE) {
    return "File must be 50 MB or smaller."
  }
  return ""
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  )
}

/** Shared add/edit product form used by the seller dashboard. */
export function ProductForm({ mode, initial }: ProductFormProps) {
  const router = useRouter()

  // Categories (public endpoint returns active categories only)
  const [categories, setCategories] = useState<Category[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categoriesError, setCategoriesError] = useState<string | null>(null)
  const [categoriesReloadKey, setCategoriesReloadKey] = useState(0)

  // Main fields
  const [name, setName] = useState(initial?.name ?? "")
  const [category, setCategory] = useState(initial?.category ?? "")
  const [shortDescription, setShortDescription] = useState(
    initial?.shortDescription ?? ""
  )
  const [fullDescription, setFullDescription] = useState(
    initial?.fullDescription ?? ""
  )

  // Images
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState(
    initial?.thumbnail ?? ""
  )
  const [previews, setPreviews] = useState<PreviewItem[]>(() =>
    (initial?.previewImages ?? []).map((url, index) => ({
      id: `existing-${index}`,
      url,
      preview: url,
    }))
  )

  // Digital product file
  const [productFile, setProductFile] = useState<File | null>(null)

  // Pricing and tags
  const [price, setPrice] = useState(
    initial ? String(initial.price) : ""
  )
  const [discountPrice, setDiscountPrice] = useState(
    initial?.discountPrice != null ? String(initial.discountPrice) : ""
  )
  const [tags, setTags] = useState<string[]>(initial?.tags ?? [])
  const [tagInput, setTagInput] = useState("")

  // Validation and submit state
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [step, setStep] = useState("")

  useEffect(() => {
    let cancelled = false

    apiFetch<{ data: Category[] }>("/categories")
      .then((result) => {
        if (cancelled) return
        setCategories(result.data ?? [])
        setCategoriesError(null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setCategoriesError(
          err instanceof Error ? err.message : "Something went wrong"
        )
      })
      .finally(() => {
        if (!cancelled) setCategoriesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [categoriesReloadKey])

  const retryCategories = () => {
    setCategoriesLoading(true)
    setCategoriesError(null)
    setCategoriesReloadKey((key) => key + 1)
  }

  const clearError = (field: keyof FormErrors) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  // ----- Image handlers -----

  const handleThumbnailChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    const message = validateImageFile(file)
    if (message) {
      setErrors((prev) => ({ ...prev, thumbnail: message }))
      return
    }

    if (thumbnailPreview.startsWith("blob:")) {
      URL.revokeObjectURL(thumbnailPreview)
    }

    setThumbnailFile(file)
    setThumbnailPreview(URL.createObjectURL(file))
    clearError("thumbnail")
  }

  const handlePreviewsChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ""
    if (files.length === 0) return

    const slotsLeft = 8 - previews.length
    if (slotsLeft <= 0) {
      setErrors((prev) => ({
        ...prev,
        previewImages: "You can add up to 8 preview images.",
      }))
      return
    }

    const accepted: PreviewItem[] = []
    let firstError = ""

    for (const file of files) {
      if (accepted.length >= slotsLeft) {
        firstError = "You can add up to 8 preview images."
        break
      }

      const message = validateImageFile(file)
      if (message) {
        firstError = `${file.name}: ${message}`
        continue
      }

      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        preview: URL.createObjectURL(file),
      })
    }

    if (accepted.length > 0) {
      setPreviews((prev) => [...prev, ...accepted])
      setErrors((prev) => ({
        ...prev,
        previewImages: firstError || undefined,
      }))
    } else if (firstError) {
      setErrors((prev) => ({ ...prev, previewImages: firstError }))
    }
  }

  const removePreview = (item: PreviewItem) => {
    if (item.preview.startsWith("blob:")) {
      URL.revokeObjectURL(item.preview)
    }
    setPreviews((prev) => prev.filter((entry) => entry.id !== item.id))
    clearError("previewImages")
  }

  // ----- Product file handlers -----

  const handleProductFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    const message = validateProductFile(file)
    if (message) {
      setErrors((prev) => ({ ...prev, productFile: message }))
      return
    }

    setProductFile(file)
    clearError("productFile")
  }

  // ----- Tag handlers -----

  const addTag = (raw: string): boolean => {
    const value = raw.trim().toLowerCase()
    if (!value) return false

    if (value.length > 30) {
      setErrors((prev) => ({
        ...prev,
        tags: "Each tag must be 30 characters or less.",
      }))
      return false
    }
    if (tags.length >= 10) {
      setErrors((prev) => ({
        ...prev,
        tags: "You can add up to 10 tags.",
      }))
      return false
    }
    if (tags.includes(value)) {
      setErrors((prev) => ({
        ...prev,
        tags: "That tag is already added.",
      }))
      return false
    }

    setTags((prev) => [...prev, value])
    clearError("tags")
    return true
  }

  const handleTagKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault()
      if (addTag(tagInput)) setTagInput("")
      return
    }

    // Backspace on an empty input removes the last tag.
    if (event.key === "Backspace" && tagInput === "" && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1))
    }
  }

  const handleTagBlur = () => {
    if (addTag(tagInput)) setTagInput("")
  }

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((item) => item !== tag))
    clearError("tags")
  }

  // ----- Validation -----

  const validateForm = (finalTags: string[]) => {
    const nextErrors: FormErrors = {}

    const cleanName = name.trim()
    if (cleanName.length < 3 || cleanName.length > 100) {
      nextErrors.name = "Product name must be 3-100 characters."
    }

    if (!category) {
      nextErrors.category = "Please select a category."
    }

    const cleanShort = shortDescription.trim()
    if (cleanShort.length < 10 || cleanShort.length > 200) {
      nextErrors.shortDescription =
        "Short description must be 10-200 characters."
    }

    const cleanFull = fullDescription.trim()
    if (cleanFull.length < 30 || cleanFull.length > 5000) {
      nextErrors.fullDescription =
        "Full description must be 30-5000 characters."
    }

    // Thumbnail
    if (mode === "add" && !thumbnailFile) {
      nextErrors.thumbnail =
        errors.thumbnail || "Thumbnail image is required."
    } else if (mode === "edit" && !thumbnailPreview) {
      nextErrors.thumbnail = "Thumbnail image is required."
    }

    // Preview images
    if (previews.length < 1) {
      nextErrors.previewImages = "Add at least one preview image."
    } else if (previews.length > 8) {
      nextErrors.previewImages = "You can add up to 8 preview images."
    }

    // Digital file (required for new products, optional when editing)
    if (mode === "add" && !productFile) {
      nextErrors.productFile =
        errors.productFile || "Digital product file is required."
    }

    // Regular price
    let priceNumber = 0
    const priceText = price.trim()
    if (!priceText) {
      nextErrors.price = "Price is required."
    } else {
      priceNumber = Number(priceText)
      if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
        nextErrors.price = "Price must be greater than 0."
      } else if (priceNumber > 10000) {
        nextErrors.price = "Price cannot be more than 10000."
      }
    }

    // Discount price (optional, lower than the regular price)
    let discountNumber: number | null = null
    const discountText = discountPrice.trim()
    if (discountText) {
      discountNumber = Number(discountText)
      if (
        !Number.isFinite(discountNumber) ||
        discountNumber <= 0 ||
        discountNumber > 10000
      ) {
        nextErrors.discountPrice =
          "Discount price must be between 0.01 and 10000."
      } else if (!nextErrors.price && discountNumber >= priceNumber) {
        nextErrors.discountPrice =
          "Discount price must be lower than the regular price."
      }
    }

    // Tags
    if (finalTags.length === 0) {
      nextErrors.tags = "Add at least one tag."
    } else if (finalTags.length > 10) {
      nextErrors.tags = "You can add up to 10 tags."
    } else if (finalTags.some((tag) => tag.length > 30)) {
      nextErrors.tags = "Each tag must be 30 characters or less."
    }

    return {
      nextErrors,
      cleanName,
      cleanShort,
      cleanFull,
      priceNumber,
      discountNumber,
    }
  }

  const focusFirstError = (nextErrors: FormErrors) => {
    const fieldIds: Array<[keyof FormErrors, string]> = [
      ["name", "product-name"],
      ["category", "category"],
      ["shortDescription", "short-description"],
      ["fullDescription", "full-description"],
      ["thumbnail", "thumbnail-input"],
      ["previewImages", "preview-input"],
      ["productFile", "product-file-input"],
      ["price", "price"],
      ["discountPrice", "discount-price"],
      ["tags", "tag-input"],
    ]

    const first = fieldIds.find(([field]) => nextErrors[field])
    if (first) document.getElementById(first[1])?.focus()
  }

  // ----- Submit -----

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    // Include a tag the user typed but did not add yet.
    let finalTags = tags
    let pendingTagError: string | undefined
    const pendingTag = tagInput.trim().toLowerCase()

    if (pendingTag) {
      if (pendingTag.length > 30) {
        pendingTagError = "Each tag must be 30 characters or less."
      } else if (!tags.includes(pendingTag)) {
        if (tags.length >= 10) {
          pendingTagError = "You can add up to 10 tags."
        } else {
          finalTags = [...tags, pendingTag]
        }
      }
    }

    const { nextErrors, cleanName, cleanShort, cleanFull, priceNumber, discountNumber } =
      validateForm(finalTags)

    if (pendingTagError) nextErrors.tags = pendingTagError

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors)
      return
    }

    if (pendingTag && finalTags !== tags) {
      setTags(finalTags)
      setTagInput("")
    }

    setSubmitting(true)

    try {
      // 1) Upload any new images.
      const hasNewImages =
        mode === "add" ||
        Boolean(thumbnailFile) ||
        previews.some((item) => !item.url && item.file)

      if (hasNewImages) setStep("Uploading images...")

      let thumbnailUrl = initial?.thumbnail ?? ""
      if (thumbnailFile) {
        thumbnailUrl = await uploadImage(thumbnailFile)
      }

      const previewUrls: string[] = []
      for (const item of previews) {
        if (item.url) {
          previewUrls.push(item.url)
        } else if (item.file) {
          previewUrls.push(await uploadImage(item.file))
        }
      }

      // 2) Upload a new digital file (always for add, optional for edit).
      let uploadedFileKey: string | undefined
      let uploadedFileSize: number | undefined

      if (productFile) {
        setStep("Uploading file...")

        const target = await apiFetch<{
          data: { bucket: string; key: string; token: string }
        }>("/seller/products/upload-url", {
          method: "POST",
          body: JSON.stringify({
            fileName: productFile.name,
            fileSize: productFile.size,
          }),
        })

        const { error: uploadError } = await supabase.storage
          .from(target.data.bucket)
          .uploadToSignedUrl(target.data.key, target.data.token, productFile)

        if (uploadError) {
          throw new Error(
            `Could not upload the product file: ${uploadError.message || "Please try again."}`
          )
        }

        uploadedFileKey = target.data.key
        uploadedFileSize = productFile.size
      }

      setStep("Saving product...")

      if (mode === "add") {
        if (!productFile || !uploadedFileKey) {
          throw new Error("Digital product file is required.")
        }

        await apiFetch("/seller/products", {
          method: "POST",
          body: JSON.stringify({
            name: cleanName,
            category,
            shortDescription: cleanShort,
            fullDescription: cleanFull,
            thumbnail: thumbnailUrl,
            previewImages: previewUrls,
            fileKey: uploadedFileKey,
            fileSize: productFile.size,
            price: priceNumber,
            discountPrice: discountNumber,
            tags: finalTags,
          }),
        })

        toast.success("Product submitted for approval")
        router.push("/dashboard/seller/products")
        return
      }

      // Edit mode: send only the fields that changed.
      if (!initial) throw new Error("Product not found")

      const changes: Record<string, unknown> = {}

      if (cleanName !== initial.name) changes.name = cleanName
      if (category !== initial.category) changes.category = category
      if (cleanShort !== initial.shortDescription) {
        changes.shortDescription = cleanShort
      }
      if (cleanFull !== initial.fullDescription) {
        changes.fullDescription = cleanFull
      }
      if (thumbnailUrl !== initial.thumbnail) changes.thumbnail = thumbnailUrl
      if (
        JSON.stringify(previewUrls) !==
        JSON.stringify(initial.previewImages ?? [])
      ) {
        changes.previewImages = previewUrls
      }
      if (priceNumber !== initial.price) changes.price = priceNumber
      if (discountNumber !== (initial.discountPrice ?? null)) {
        changes.discountPrice = discountNumber
      }
      if (
        JSON.stringify(finalTags) !== JSON.stringify(initial.tags ?? [])
      ) {
        changes.tags = finalTags
      }
      // fileKey and fileSize must always be sent together.
      if (uploadedFileKey && uploadedFileSize !== undefined) {
        changes.fileKey = uploadedFileKey
        changes.fileSize = uploadedFileSize
      }

      if (Object.keys(changes).length === 0) {
        toast.info("No changes to save")
        return
      }

      const result = await apiFetch<{ message?: string }>(
        `/seller/products/${initial.id}`,
        {
          method: "PATCH",
          body: JSON.stringify(changes),
        }
      )

      toast.success(result?.message || "Product updated")
      router.push("/dashboard/seller/products")
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong"
      )
    } finally {
      setSubmitting(false)
      setStep("")
    }
  }

  // ----- Derived display values -----

  const categoryItems = categories.reduce<Record<string, string>>(
    (acc, item) => {
      acc[item.id] = item.name
      return acc
    },
    {}
  )

  const newFileType = productFile ? getExtension(productFile.name) : ""
  const displayFileType =
    productFile !== null
      ? newFileType
      : mode === "edit" && initial
        ? initial.fileType
        : ""
  const displayFileSize =
    productFile !== null
      ? productFile.size
      : mode === "edit" && initial
        ? initial.fileSize
        : 0
  const displayFileName =
    productFile !== null ? productFile.name : "Current file"

  const submitLabel =
    step ||
    (mode === "add" ? "Submit Product" : "Save Changes")

  return (
    <div className="max-w-3xl space-y-5">
      {/* Rejected notice (edit mode) */}
      {mode === "edit" && initial?.status === "rejected" ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800"
        >
          <CircleAlert
            className="mt-0.5 size-5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-semibold">Your product was rejected</h2>
            <p className="mt-1 text-sm break-words">
              {initial.rejectionReason || "No reason provided."}
            </p>
            <p className="mt-2 text-sm font-medium">
              Saving will send this product for review again.
            </p>
          </div>
        </div>
      ) : null}

      {/* Helper text */}
      <div className="flex items-start gap-2 rounded-xl border border-primary/15 bg-primary/5 p-3 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          New and edited products are reviewed by an admin before they go live.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Product name */}
          <div className="space-y-1.5">
            <Label htmlFor="product-name">Product Name</Label>
            <Input
              id="product-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                clearError("name")
              }}
              placeholder="e.g. Portfolio Website Template"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "product-name-error" : undefined}
              disabled={submitting}
              className="h-10 px-3"
            />
            <FieldError id="product-name-error" message={errors.name} />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label htmlFor="category">Category</Label>

            {categoriesLoading ? (
              <Skeleton className="h-10 w-full rounded-lg" />
            ) : categoriesError ? (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                <span className="break-words">
                  Could not load categories. {categoriesError}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={retryCategories}
                >
                  Retry
                </Button>
              </div>
            ) : categories.length === 0 ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                No active categories are available right now. Please try again
                later.
              </p>
            ) : (
              <Select
                items={categoryItems}
                value={category || null}
                onValueChange={(value) => {
                  setCategory((value as string | null) ?? "")
                  clearError("category")
                }}
                disabled={submitting}
              >
                <SelectTrigger
                  id="category"
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={
                    errors.category ? "category-error" : undefined
                  }
                  className="h-10 w-full px-3"
                >
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <FieldError id="category-error" message={errors.category} />
          </div>

          {/* Short description */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="short-description">Short Description</Label>
              <span
                id="short-description-count"
                className={cn(
                  "text-xs tabular-nums",
                  shortDescription.length > 200
                    ? "text-destructive"
                    : "text-muted-foreground"
                )}
              >
                {shortDescription.length}/200
              </span>
            </div>
            <Textarea
              id="short-description"
              value={shortDescription}
              onChange={(event) => {
                setShortDescription(event.target.value)
                clearError("shortDescription")
              }}
              placeholder="A short summary shown on product cards..."
              aria-invalid={Boolean(errors.shortDescription)}
              aria-describedby={
                errors.shortDescription
                  ? "short-description-count short-description-error"
                  : "short-description-count"
              }
              disabled={submitting}
              className="min-h-20 px-3 py-2"
            />
            <FieldError
              id="short-description-error"
              message={errors.shortDescription}
            />
          </div>

          {/* Full description */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="full-description">Full Description</Label>
              <span
                id="full-description-count"
                className={cn(
                  "text-xs tabular-nums",
                  fullDescription.length > 5000
                    ? "text-destructive"
                    : "text-muted-foreground"
                )}
              >
                {fullDescription.length}/5000
              </span>
            </div>
            <Textarea
              id="full-description"
              value={fullDescription}
              onChange={(event) => {
                setFullDescription(event.target.value)
                clearError("fullDescription")
              }}
              placeholder="Describe everything buyers need to know about this product..."
              aria-invalid={Boolean(errors.fullDescription)}
              aria-describedby={
                errors.fullDescription
                  ? "full-description-count full-description-error"
                  : "full-description-count"
              }
              disabled={submitting}
              className="min-h-40 px-3 py-2"
            />
            <FieldError
              id="full-description-error"
              message={errors.fullDescription}
            />
          </div>

          {/* Thumbnail */}
          <div className="space-y-2">
            <Label htmlFor="thumbnail-input">Thumbnail Image</Label>
            <p id="thumbnail-help" className="text-xs text-muted-foreground">
              JPG, PNG or WebP, up to 4 MB.
            </p>

            {thumbnailPreview ? (
              <div className="relative aspect-video w-full max-w-sm overflow-hidden rounded-xl border border-border bg-muted">
                <Image
                  src={thumbnailPreview}
                  alt="Thumbnail preview"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            ) : null}

            <Input
              id="thumbnail-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleThumbnailChange}
              aria-invalid={Boolean(errors.thumbnail)}
              aria-describedby={
                errors.thumbnail
                  ? "thumbnail-help thumbnail-error"
                  : "thumbnail-help"
              }
              disabled={submitting}
              className="h-10 cursor-pointer file:mr-3 file:rounded-full file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary"
            />
            <FieldError id="thumbnail-error" message={errors.thumbnail} />
          </div>

          {/* Preview images */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="preview-input">Preview Images</Label>
              <span
                id="preview-count"
                className="text-xs text-muted-foreground tabular-nums"
              >
                {previews.length}/8
              </span>
            </div>
            <p id="preview-help" className="text-xs text-muted-foreground">
              Add 1-8 images (JPG, PNG or WebP, up to 4 MB each).
            </p>

            {previews.length > 0 ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {previews.map((item, index) => (
                  <div
                    key={item.id}
                    className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted"
                  >
                    <Image
                      src={item.preview}
                      alt={`Preview image ${index + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePreview(item)}
                      disabled={submitting}
                      aria-label={`Remove preview image ${index + 1}`}
                      className="absolute top-1 right-1 inline-flex size-6 items-center justify-center rounded-full bg-background/90 text-destructive shadow-sm outline-none transition-colors hover:bg-background focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <Input
              id="preview-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handlePreviewsChange}
              aria-invalid={Boolean(errors.previewImages)}
              aria-describedby={
                errors.previewImages
                  ? "preview-help preview-count preview-error"
                  : "preview-help preview-count"
              }
              disabled={submitting || previews.length >= 8}
              className="h-10 cursor-pointer file:mr-3 file:rounded-full file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary"
            />
            <FieldError id="preview-error" message={errors.previewImages} />
          </div>

          {/* Digital product file */}
          <div className="space-y-2">
            <Label htmlFor="product-file-input">Digital Product File</Label>
            <p id="product-file-help" className="text-xs text-muted-foreground">
              {mode === "edit"
                ? "Leave empty to keep the current file. "
                : ""}
              Allowed: {ALLOWED_FILE_EXTENSIONS.join(", ")}. Max 50 MB.
            </p>

            {displayFileType ? (
              <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <Upload
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span
                      className="truncate text-sm font-medium text-foreground"
                      title={displayFileName}
                    >
                      {displayFileName}
                    </span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {formatFileSize(displayFileSize)}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="file-type">File Type</Label>
                    <Input
                      id="file-type"
                      value={displayFileType}
                      readOnly
                      aria-readonly="true"
                      className="h-10 bg-muted/60 px-3"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="file-size">File Size</Label>
                    <Input
                      id="file-size"
                      value={formatFileSize(displayFileSize)}
                      readOnly
                      aria-readonly="true"
                      className="h-10 bg-muted/60 px-3"
                    />
                  </div>
                </div>

                {mode === "edit" && productFile ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => {
                      setProductFile(null)
                      clearError("productFile")
                    }}
                    disabled={submitting}
                  >
                    <X aria-hidden="true" />
                    Keep current file instead
                  </Button>
                ) : null}
              </div>
            ) : null}

            <Input
              id="product-file-input"
              type="file"
              accept={ALLOWED_FILE_EXTENSIONS.map((ext) => `.${ext}`).join(",")}
              onChange={handleProductFileChange}
              aria-invalid={Boolean(errors.productFile)}
              aria-describedby={
                errors.productFile
                  ? "product-file-help product-file-error"
                  : "product-file-help"
              }
              disabled={submitting}
              className="h-10 cursor-pointer file:mr-3 file:rounded-full file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary"
            />
            <FieldError id="product-file-error" message={errors.productFile} />
          </div>

          {/* Pricing */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="price">Regular Price (USD)</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="29.00"
                value={price}
                onChange={(event) => {
                  setPrice(event.target.value)
                  clearError("price")
                  clearError("discountPrice")
                }}
                aria-invalid={Boolean(errors.price)}
                aria-describedby={errors.price ? "price-error" : undefined}
                disabled={submitting}
                className="h-10 px-3"
              />
              <FieldError id="price-error" message={errors.price} />
              {!errors.price && price && Number(price) > 0 ? (
                <p className="text-xs text-muted-foreground">
                  Buyers pay {formatPrice(Number(price))}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="discount-price">
                Discount Price{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Input
                id="discount-price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="19.00"
                value={discountPrice}
                onChange={(event) => {
                  setDiscountPrice(event.target.value)
                  clearError("discountPrice")
                }}
                aria-invalid={Boolean(errors.discountPrice)}
                aria-describedby={
                  errors.discountPrice ? "discount-price-error" : undefined
                }
                disabled={submitting}
                className="h-10 px-3"
              />
              <FieldError
                id="discount-price-error"
                message={errors.discountPrice}
              />
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label htmlFor="tag-input">Tags</Label>
            <p id="tags-help" className="text-xs text-muted-foreground">
              Add 1-10 tags. Type a tag and press Enter or comma.
            </p>

            {tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      disabled={submitting}
                      aria-label={`Remove tag ${tag}`}
                      className="inline-flex size-4 items-center justify-center rounded-full outline-none hover:bg-primary/15 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            ) : null}

            <Input
              id="tag-input"
              value={tagInput}
              onChange={(event) => {
                setTagInput(event.target.value)
                clearError("tags")
              }}
              onKeyDown={handleTagKeyDown}
              onBlur={handleTagBlur}
              placeholder={
                tags.length >= 10
                  ? "Maximum 10 tags reached"
                  : "e.g. react, template, responsive"
              }
              aria-invalid={Boolean(errors.tags)}
              aria-describedby={
                errors.tags ? "tags-help tags-error" : "tags-help"
              }
              disabled={submitting || tags.length >= 10}
              className="h-10 px-3"
            />
            <FieldError id="tags-error" message={errors.tags} />
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
            <Button
              type="submit"
              size="lg"
              className="min-w-52"
              disabled={submitting}
            >
              {submitting ? (
                <LoaderCircle
                  className="animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              {submitLabel}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              render={<Link href="/dashboard/seller/products" />}
              nativeButton={false}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
