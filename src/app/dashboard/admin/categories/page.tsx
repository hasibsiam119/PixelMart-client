"use client"

import { useEffect, useState, type FormEvent } from "react"
import {
  CircleAlert,
  CirclePlus,
  LoaderCircle,
  Pencil,
  Power,
  Tags,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { apiFetch } from "@/lib/api"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Category } from "@/types/product"

type AdminCategory = Category & {
  isActive: boolean
  productCount: number
}

type FormErrors = {
  name?: string
  description?: string
}

export default function AdminCategoriesPage() {
  // List state
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // Add / edit dialog state
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCategory | null>(null)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [formErrors, setFormErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Id of the row with an activate/deactivate request running
  const [busyId, setBusyId] = useState<string | null>(null)

  const refetch = () => setReloadKey((key) => key + 1)

  // Load all categories (including inactive) on mount and after changes.
  useEffect(() => {
    let cancelled = false

    apiFetch<{ data: AdminCategory[] }>("/admin/categories")
      .then((result) => {
        if (cancelled) return
        setCategories(result.data ?? [])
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
    refetch()
  }

  const openAddDialog = () => {
    setEditing(null)
    setName("")
    setDescription("")
    setFormErrors({})
    setFormError(null)
    setFormOpen(true)
  }

  const openEditDialog = (category: AdminCategory) => {
    setEditing(category)
    setName(category.name)
    setDescription(category.description ?? "")
    setFormErrors({})
    setFormError(null)
    setFormOpen(true)
  }

  const closeFormDialog = () => {
    if (saving) return
    setFormOpen(false)
    setFormErrors({})
    setFormError(null)
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return

    const nextErrors: FormErrors = {}
    const cleanName = name.trim()
    const cleanDescription = description.trim()

    if (cleanName.length < 2 || cleanName.length > 40) {
      nextErrors.name = "Category name must be 2-40 characters."
    }
    if (cleanDescription.length > 200) {
      nextErrors.description = "Description must be at most 200 characters."
    }

    setFormErrors(nextErrors)
    if (nextErrors.name || nextErrors.description) return

    setSaving(true)
    setFormError(null)

    try {
      const body = { name: cleanName, description: cleanDescription }
      const result = editing
        ? await apiFetch<{ message?: string }>(
            `/admin/categories/${editing.id}`,
            { method: "PATCH", body: JSON.stringify(body) }
          )
        : await apiFetch<{ message?: string }>("/admin/categories", {
            method: "POST",
            body: JSON.stringify(body),
          })

      toast.success(
        result?.message || (editing ? "Category updated" : "Category created")
      )
      setFormOpen(false)
      refetch()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong"
      toast.error(message)
      setFormError(message)
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (category: AdminCategory) => {
    if (busyId) return

    setBusyId(category.id)

    try {
      const result = await apiFetch<{ message?: string }>(
        `/admin/categories/${category.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: !category.isActive }),
        }
      )
      toast.success(result?.message || "Category updated")
      refetch()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong"
      )
    } finally {
      setBusyId(null)
    }
  }

  const openDeleteDialog = (category: AdminCategory) => {
    setDeleteTarget(category)
    setDeleteError(null)
  }

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return

    setDeleting(true)
    setDeleteError(null)

    try {
      const result = await apiFetch<{ message?: string }>(
        `/admin/categories/${deleteTarget.id}`,
        { method: "DELETE" }
      )
      toast.success(result?.message || "Category deleted")
      setDeleteTarget(null)
      refetch()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong"
      toast.error(message)
      setDeleteError(message)
    } finally {
      setDeleting(false)
    }
  }

  const actionsDisabled = saving || deleting || busyId !== null
  const descriptionCount = description.length

  return (
    <>
      <PageHeader
        title="Categories"
        description="Organise products into marketplace categories."
        action={
          <Button
            type="button"
            onClick={openAddDialog}
            disabled={actionsDisabled}
          >
            <CirclePlus aria-hidden="true" />
            Add Category
          </Button>
        }
      />

      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <Table className="min-w-[760px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3">Name</TableHead>
              <TableHead className="px-4 py-3">Description</TableHead>
              <TableHead className="px-4 py-3">Products</TableHead>
              <TableHead className="px-4 py-3">Status</TableHead>
              <TableHead className="px-4 py-3 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-56" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-10" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Skeleton className="h-7 w-14 rounded-full" />
                      <Skeleton className="h-7 w-20 rounded-full" />
                      <Skeleton className="h-7 w-16 rounded-full" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : error ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={5}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div
                    role="alert"
                    className="mx-auto flex max-w-sm flex-col items-center gap-3"
                  >
                    <div className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                      <CircleAlert className="size-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Could not load categories
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {error}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRetry}
                    >
                      Retry
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : categories.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={5}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Tags className="size-5" aria-hidden="true" />
                    </div>
                    <p className="font-medium text-foreground">
                      No categories yet
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Add your first category to get started.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="px-4 py-3">
                    <span className="block max-w-44 truncate font-medium text-foreground">
                      {category.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Created {formatDate(category.createdAt)}
                    </span>
                  </TableCell>

                  <TableCell className="max-w-xs px-4 py-3 whitespace-normal text-muted-foreground">
                    {category.description || "—"}
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    {category.productCount ?? 0}
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-medium",
                        category.isActive
                          ? "border-emerald-200 bg-emerald-100 text-emerald-800"
                          : "border-slate-200 bg-slate-100 text-slate-700"
                      )}
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>

                  <TableCell className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => openEditDialog(category)}
                        disabled={actionsDisabled}
                        aria-label={`Edit ${category.name}`}
                      >
                        <Pencil aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => void handleToggleActive(category)}
                        disabled={actionsDisabled}
                        aria-label={`${category.isActive ? "Deactivate" : "Activate"} ${category.name}`}
                      >
                        {busyId === category.id ? (
                          <LoaderCircle
                            className="animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Power aria-hidden="true" />
                        )}
                        {category.isActive ? "Deactivate" : "Activate"}
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="xs"
                        onClick={() => openDeleteDialog(category)}
                        disabled={actionsDisabled}
                        aria-label={`Delete ${category.name}`}
                      >
                        <Trash2 aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add / Edit dialog */}
      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!open) closeFormDialog()
        }}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSave} noValidate className="grid gap-4">
            <DialogHeader>
              <DialogTitle>
                {editing ? "Edit Category" : "Add Category"}
              </DialogTitle>
              <DialogDescription>
                {editing
                  ? "Update the category name or description."
                  : "Create a new category for marketplace products."}
              </DialogDescription>
            </DialogHeader>

            {formError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
              >
                <CircleAlert
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="break-words">{formError}</span>
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="category-name">Name</Label>
              <Input
                id="category-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setFormErrors((prev) => ({ ...prev, name: undefined }))
                  setFormError(null)
                }}
                placeholder="e.g. Website Templates"
                aria-invalid={Boolean(formErrors.name)}
                aria-describedby={
                  formErrors.name ? "category-name-error" : undefined
                }
                disabled={saving}
                className="h-10 px-3"
              />
              {formErrors.name ? (
                <p
                  id="category-name-error"
                  className="text-sm text-destructive"
                >
                  {formErrors.name}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="category-description">
                  Description{" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <span
                  id="category-description-count"
                  className={cn(
                    "text-xs tabular-nums",
                    descriptionCount > 200
                      ? "text-destructive"
                      : "text-muted-foreground"
                  )}
                >
                  {descriptionCount}/200
                </span>
              </div>
              <Textarea
                id="category-description"
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value)
                  setFormErrors((prev) => ({
                    ...prev,
                    description: undefined,
                  }))
                  setFormError(null)
                }}
                placeholder="Short description of what belongs in this category..."
                aria-invalid={Boolean(formErrors.description)}
                aria-describedby={
                  formErrors.description
                    ? "category-description-count category-description-error"
                    : "category-description-count"
                }
                disabled={saving}
                className="min-h-24 px-3 py-2"
              />
              {formErrors.description ? (
                <p
                  id="category-description-error"
                  className="text-sm text-destructive"
                >
                  {formErrors.description}
                </p>
              ) : null}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={closeFormDialog}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <LoaderCircle
                    className="animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                {saving
                  ? "Saving..."
                  : editing
                    ? "Save Changes"
                    : "Add Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setDeleteTarget(null)
            setDeleteError(null)
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete category</DialogTitle>
            <DialogDescription>
              Delete &quot;{deleteTarget?.name}&quot;? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          {deleteError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span className="break-words">{deleteError}</span>
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDeleteTarget(null)
                setDeleteError(null)
              }}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleDelete()}
              disabled={deleting}
            >
              {deleting ? (
                <LoaderCircle className="animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 aria-hidden="true" />
              )}
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
