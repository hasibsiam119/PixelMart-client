"use client"

import { useEffect, useRef, useState } from "react"
import {
  CircleAlert,
  Eye,
  LoaderCircle,
  Pencil,
  Power,
  RefreshCw,
  Search,
  Users,
} from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { Pagination } from "@/components/dashboard/Pagination"
import {
  resolveDashboardRole,
  roleBadgeClasses,
  roleLabels,
} from "@/components/dashboard/navConfig"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { apiFetch } from "@/lib/api"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { PageResult } from "@/types/product"

const PAGE_SIZE = 10

type UserRole = "buyer" | "seller" | "admin"

type AdminUser = {
  id: string
  name: string
  email: string
  image: string | null
  role: UserRole
  status: "active" | "blocked"
  createdAt: string | null
  updatedAt: string | null
}

type AdminUserDetail = AdminUser & {
  phone?: string
  bio?: string
}

const ROLE_FILTERS = [
  { label: "All roles", value: "all" },
  { label: "Buyer", value: "buyer" },
  { label: "Seller", value: "seller" },
  { label: "Admin", value: "admin" },
]

const STATUS_FILTERS = [
  { label: "All statuses", value: "all" },
  { label: "Active", value: "active" },
  { label: "Blocked", value: "blocked" },
]

const ROLE_OPTIONS = [
  { label: "Buyer", value: "buyer" },
  { label: "Seller", value: "seller" },
  { label: "Admin", value: "admin" },
]

function getInitials(name?: string): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  )
}

function RoleBadge({ role }: { role: UserRole }) {
  const resolved = resolveDashboardRole(role)
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        roleBadgeClasses[resolved]
      )}
    >
      {roleLabels[resolved]}
    </span>
  )
}

function AccountStatusBadge({ status }: { status: AdminUser["status"] }) {
  const blocked = status === "blocked"
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        blocked
          ? "border-red-200 bg-red-100 text-red-800"
          : "border-emerald-200 bg-emerald-100 text-emerald-800"
      )}
    >
      {blocked ? "Blocked" : "Active"}
    </Badge>
  )
}

function DetailItem({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm break-words text-foreground">{children}</dd>
    </div>
  )
}

export default function AdminUsersPage() {
  const [searchInput, setSearchInput] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)

  const queryKey = JSON.stringify([
    debouncedSearch,
    roleFilter,
    statusFilter,
    page,
    reloadKey,
  ])

  const [resultState, setResultState] = useState<{
    key: string
    users: AdminUser[]
    total: number
    totalPages: number
  } | null>(null)
  const [errorState, setErrorState] = useState<{
    key: string
    message: string
  } | null>(null)

  const hasResult = resultState?.key === queryKey
  const users = hasResult ? resultState.users : []
  const total = hasResult ? resultState.total : 0
  const totalPages = hasResult ? resultState.totalPages : 0
  const error = errorState?.key === queryKey ? errorState.message : null
  const loading = !hasResult && error === null

  // Debounce the search input and reset pagination when it changes.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim())
      setPage(1)
    }, 400)

    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams()

    if (debouncedSearch) params.set("search", debouncedSearch)
    if (roleFilter !== "all") params.set("role", roleFilter)
    if (statusFilter !== "all") params.set("status", statusFilter)
    params.set("page", String(page))
    params.set("limit", String(PAGE_SIZE))

    apiFetch<PageResult<AdminUser>>(`/admin/users?${params.toString()}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (response.totalPages > 0 && page > response.totalPages) {
          setPage(response.totalPages)
          return
        }

        setResultState({
          key: queryKey,
          users: response.data ?? [],
          total: response.total ?? 0,
          totalPages: response.totalPages ?? 0,
        })
        setErrorState(null)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setErrorState({
          key: queryKey,
          message: err instanceof Error ? err.message : "Something went wrong",
        })
      })

    return () => controller.abort()
  }, [debouncedSearch, page, queryKey, roleFilter, statusFilter])

  // View details dialog
  const [viewTarget, setViewTarget] = useState<AdminUser | null>(null)
  const [viewDetail, setViewDetail] = useState<AdminUserDetail | null>(null)
  const [viewLoading, setViewLoading] = useState(false)
  const [viewError, setViewError] = useState<string | null>(null)
  const viewRequestRef = useRef(0)

  const openView = async (user: AdminUser) => {
    const requestId = viewRequestRef.current + 1
    viewRequestRef.current = requestId
    setViewTarget(user)
    setViewDetail(null)
    setViewError(null)
    setViewLoading(true)

    try {
      const response = await apiFetch<{ data: AdminUserDetail }>(
        `/admin/users/${encodeURIComponent(user.id)}`
      )
      if (viewRequestRef.current !== requestId) return
      setViewDetail(response.data)
    } catch (err: unknown) {
      if (viewRequestRef.current !== requestId) return
      setViewError(
        err instanceof Error ? err.message : "Could not load user details."
      )
    } finally {
      if (viewRequestRef.current === requestId) setViewLoading(false)
    }
  }

  const closeView = () => {
    viewRequestRef.current += 1
    setViewTarget(null)
    setViewDetail(null)
    setViewError(null)
    setViewLoading(false)
  }

  // Change role dialog
  const [roleTarget, setRoleTarget] = useState<AdminUser | null>(null)
  const [newRole, setNewRole] = useState<UserRole>("buyer")
  const [roleError, setRoleError] = useState<string | null>(null)
  const [roleSaving, setRoleSaving] = useState(false)

  const openRoleDialog = (user: AdminUser) => {
    setRoleTarget(user)
    setNewRole(user.role)
    setRoleError(null)
  }

  const handleChangeRole = async () => {
    if (!roleTarget || roleSaving) return
    setRoleSaving(true)
    setRoleError(null)

    try {
      const result = await apiFetch<{ message?: string }>(
        `/admin/users/${encodeURIComponent(roleTarget.id)}/role`,
        { method: "PATCH", body: JSON.stringify({ role: newRole }) }
      )
      toast.success(result?.message || "User role updated")
      setRoleTarget(null)
      setReloadKey((key) => key + 1)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not update user role."
      setRoleError(message)
      toast.error(message)
    } finally {
      setRoleSaving(false)
    }
  }

  // Block / unblock confirmation dialog
  const [statusTarget, setStatusTarget] = useState<AdminUser | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [statusSaving, setStatusSaving] = useState(false)
  const nextStatus =
    statusTarget?.status === "blocked" ? "unblock" : "block"

  const handleStatusChange = async () => {
    if (!statusTarget || statusSaving) return
    setStatusSaving(true)
    setStatusError(null)

    try {
      const result = await apiFetch<{ message?: string }>(
        `/admin/users/${encodeURIComponent(statusTarget.id)}/${nextStatus}`,
        { method: "PATCH" }
      )
      toast.success(
        result?.message ||
          (nextStatus === "block" ? "User blocked" : "User unblocked")
      )
      setStatusTarget(null)
      setReloadKey((key) => key + 1)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not update user status."
      setStatusError(message)
      toast.error(message)
    } finally {
      setStatusSaving(false)
    }
  }

  const refetch = () => setReloadKey((key) => key + 1)

  return (
    <>
      <PageHeader
        title="Users"
        description="Manage all buyer and seller accounts on PixelMart."
        action={
          <Button
            type="button"
            variant="outline"
            onClick={refetch}
            disabled={loading}
          >
            <RefreshCw aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-4 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-40">
              <Label htmlFor="admin-user-role" className="sr-only">
                Filter by role
              </Label>
              <Select
                items={ROLE_FILTERS}
                value={roleFilter}
                onValueChange={(value) => {
                  setRoleFilter(String(value ?? "all"))
                  setPage(1)
                }}
              >
                <SelectTrigger id="admin-user-role" className="h-10 w-full px-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_FILTERS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-40">
              <Label htmlFor="admin-user-status" className="sr-only">
                Filter by account status
              </Label>
              <Select
                items={STATUS_FILTERS}
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(String(value ?? "all"))
                  setPage(1)
                }}
              >
                <SelectTrigger
                  id="admin-user-status"
                  className="h-10 w-full px-3"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_FILTERS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="relative w-full lg:max-w-xs">
            <Label htmlFor="admin-user-search" className="sr-only">
              Search users
            </Label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-user-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search name or email..."
              className="h-10 pr-3 pl-9"
            />
          </div>
        </div>

        <Table className="min-w-[1040px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3">Name</TableHead>
              <TableHead className="px-4 py-3">Email</TableHead>
              <TableHead className="px-4 py-3">Role</TableHead>
              <TableHead className="px-4 py-3">Account Status</TableHead>
              <TableHead className="px-4 py-3">Registration Date</TableHead>
              <TableHead className="px-4 py-3 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="size-9 rounded-full" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Skeleton className="h-7 w-14 rounded-full" />
                      <Skeleton className="h-7 w-24 rounded-full" />
                      <Skeleton className="h-7 w-14 rounded-full" />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : error ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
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
                        Could not load users
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {error}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={refetch}
                    >
                      Retry
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="px-4 py-12 text-center whitespace-normal"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Users className="size-5" aria-hidden="true" />
                    </div>
                    <p className="font-medium text-foreground">
                      No users found
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Try changing the search or filters.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {
                const blocked = user.status === "blocked"

                return (
                  <TableRow key={user.id}>
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          {user.image ? (
                            <AvatarImage src={user.image} alt={user.name} />
                          ) : null}
                          <AvatarFallback>
                            {getInitials(user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span
                          className="max-w-44 truncate font-medium text-foreground"
                          title={user.name}
                        >
                          {user.name || "—"}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <span
                        className="block max-w-56 truncate text-muted-foreground"
                        title={user.email}
                      >
                        {user.email}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <RoleBadge role={user.role} />
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <AccountStatusBadge status={user.status} />
                    </TableCell>

                    <TableCell className="px-4 py-3 text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => void openView(user)}
                          aria-label={`View details for ${user.name}`}
                        >
                          <Eye aria-hidden="true" />
                          View
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => openRoleDialog(user)}
                          aria-label={`Change role for ${user.name}`}
                        >
                          <Pencil aria-hidden="true" />
                          Role
                        </Button>
                        <Button
                          type="button"
                          variant={blocked ? "outline" : "destructive"}
                          size="xs"
                          onClick={() => {
                            setStatusTarget(user)
                            setStatusError(null)
                          }}
                          aria-label={`${blocked ? "Unblock" : "Block"} ${user.name}`}
                        >
                          <Power aria-hidden="true" />
                          {blocked ? "Unblock" : "Block"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>

        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
          disabled={loading || Boolean(error)}
        />
      </div>

      {/* View details dialog */}
      <Dialog
        open={viewTarget !== null}
        onOpenChange={(open) => {
          if (!open) closeView()
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>User details</DialogTitle>
            <DialogDescription>
              {viewTarget?.name || "User account"}
            </DialogDescription>
          </DialogHeader>

          {viewLoading ? (
            <div className="space-y-4" aria-busy="true">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-44" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          ) : viewError ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-center"
            >
              <CircleAlert className="size-5 text-destructive" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">{viewError}</p>
              {viewTarget ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void openView(viewTarget)}
                >
                  Retry
                </Button>
              ) : null}
            </div>
          ) : viewTarget ? (
            <div className="space-y-5">
              <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
                <Avatar className="size-10">
                  {(viewDetail?.image ?? viewTarget.image) ? (
                    <AvatarImage
                      src={(viewDetail?.image ?? viewTarget.image) as string}
                      alt={viewDetail?.name ?? viewTarget.name}
                    />
                  ) : null}
                  <AvatarFallback>
                    {getInitials(viewDetail?.name ?? viewTarget.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-foreground">
                    {viewDetail?.name ?? viewTarget.name}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {viewDetail?.email ?? viewTarget.email}
                  </p>
                </div>
                <RoleBadge role={viewDetail?.role ?? viewTarget.role} />
              </div>

              <dl className="grid gap-4 sm:grid-cols-2">
                <DetailItem label="User ID">
                  <span className="font-mono text-xs break-all">
                    {viewTarget.id}
                  </span>
                </DetailItem>
                <DetailItem label="Account status">
                  <AccountStatusBadge
                    status={viewDetail?.status ?? viewTarget.status}
                  />
                </DetailItem>
                <DetailItem label="Phone">
                  {viewDetail?.phone || "—"}
                </DetailItem>
                <DetailItem label="Registered">
                  {formatDate(viewTarget.createdAt)}
                </DetailItem>
                <DetailItem label="Last updated">
                  {formatDate(viewDetail?.updatedAt ?? viewTarget.updatedAt)}
                </DetailItem>
              </dl>

              <DetailItem label="Bio">
                <span className="whitespace-pre-wrap">
                  {viewDetail?.bio || "—"}
                </span>
              </DetailItem>
            </div>
          ) : null}

          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              Close
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change role dialog */}
      <Dialog
        open={roleTarget !== null}
        onOpenChange={(open) => {
          if (!open && !roleSaving) setRoleTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change user role</DialogTitle>
            <DialogDescription>
              Update the role for {roleTarget?.name || "this user"} (
              {roleTarget?.email}).
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="admin-change-role">New role</Label>
            <Select
              items={ROLE_OPTIONS}
              value={newRole}
              onValueChange={(value) => {
                setNewRole((value as UserRole) ?? "buyer")
                setRoleError(null)
              }}
              disabled={roleSaving}
            >
              <SelectTrigger id="admin-change-role" className="h-10 w-full px-3">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {roleError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {roleError}
            </p>
          ) : null}

          <DialogFooter>
            <DialogClose
              render={<Button type="button" variant="outline" />}
              disabled={roleSaving}
            >
              Cancel
            </DialogClose>
            <Button
              type="button"
              onClick={() => void handleChangeRole()}
              disabled={roleSaving || newRole === roleTarget?.role}
            >
              {roleSaving ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                  Updating...
                </>
              ) : (
                "Update Role"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Block / unblock confirmation dialog */}
      <Dialog
        open={statusTarget !== null}
        onOpenChange={(open) => {
          if (!open && !statusSaving) setStatusTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {nextStatus === "block" ? "Block user" : "Unblock user"}
            </DialogTitle>
            <DialogDescription>
              {nextStatus === "block"
                ? `Block ${statusTarget?.name || "this user"}? They will no longer be able to sign in or use their account.`
                : `Unblock ${statusTarget?.name || "this user"}? They will be able to sign in again.`}
            </DialogDescription>
          </DialogHeader>

          {statusError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              <CircleAlert
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              {statusError}
            </p>
          ) : null}

          <DialogFooter>
            <DialogClose
              render={<Button type="button" variant="outline" />}
              disabled={statusSaving}
            >
              Cancel
            </DialogClose>
            <Button
              type="button"
              variant={nextStatus === "block" ? "destructive" : "default"}
              onClick={() => void handleStatusChange()}
              disabled={statusSaving}
            >
              {statusSaving ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                  Updating...
                </>
              ) : nextStatus === "block" ? (
                "Block User"
              ) : (
                "Unblock User"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
