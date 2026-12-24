"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronDown,
  House,
  LayoutDashboard,
  LogOut,
  Monitor,
  Moon,
  Sun,
  UserRound,
} from "lucide-react"
import { useTheme } from "next-themes"
import { toast } from "sonner"

import {
  resolveDashboardRole,
  roleBadgeClasses,
  roleLabels,
} from "@/components/dashboard/navConfig"
import { useMounted } from "@/components/shared/ThemeToggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type SessionUser = {
  name?: string | null
  email?: string | null
  image?: string | null
  role?: string
}

const THEME_OPTIONS = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
] as const

type UserMenuProps = {
  /** Show the "Home" item — only needed inside the dashboard. */
  showHome?: boolean
}

/**
 * Account dropdown shared by the dashboard topbar and the public navbar.
 * It reads the current session itself, so it takes no user props.
 */
export function UserMenu({ showHome = false }: UserMenuProps) {
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const { theme, setTheme } = useTheme()
  const mounted = useMounted()

  const user = session?.user as unknown as SessionUser | undefined
  const role = resolveDashboardRole(user?.role)
  const roleLabel = roleLabels[role]

  const userName = user?.name?.trim() || "PixelMart user"
  const firstName = userName.split(/\s+/)[0] || "Account"
  const initial = userName.charAt(0).toUpperCase() || "P"

  const handleLogout = async () => {
    try {
      await authClient.signOut()
      toast.success("Logged out successfully")
      router.push("/login")
      router.refresh()
    } catch {
      toast.error("Could not log out. Please try again.")
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="flex items-center gap-2 rounded-full p-1 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 sm:pr-2"
      >
        <Avatar className="size-8">
          {user?.image ? (
            <AvatarImage src={user.image} alt={userName} />
          ) : null}
          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
            {initial}
          </AvatarFallback>
        </Avatar>

        {/* On mobile (< sm) only the avatar is shown. */}
        <span className="hidden max-w-28 truncate text-sm font-medium text-foreground sm:inline">
          {firstName}
        </span>
        <ChevronDown
          className="hidden size-4 text-muted-foreground sm:block"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        {/* Account header: name, email and role badge */}
        <div className="px-1.5 py-1.5">
          <p className="truncate text-sm font-semibold text-foreground">
            {userName}
          </p>
          {user?.email ? (
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          ) : null}
          <span
            className={cn(
              "mt-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
              roleBadgeClasses[role]
            )}
          >
            {roleLabel}
          </span>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          render={<Link href={`/dashboard/${role}`} />}
          className="cursor-pointer gap-2 py-1.5"
        >
          <LayoutDashboard className="size-4" aria-hidden="true" />
          Dashboard
        </DropdownMenuItem>

        <DropdownMenuItem
          render={<Link href={`/dashboard/${role}/profile`} />}
          className="cursor-pointer gap-2 py-1.5"
        >
          <UserRound className="size-4" aria-hidden="true" />
          Profile
        </DropdownMenuItem>

        {showHome ? (
          <DropdownMenuItem
            render={<Link href="/" />}
            className="cursor-pointer gap-2 py-1.5"
          >
            <House className="size-4" aria-hidden="true" />
            Home
          </DropdownMenuItem>
        ) : null}

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={mounted ? theme : undefined}
            onValueChange={(value) => setTheme(value)}
          >
            {THEME_OPTIONS.map(({ value, label, Icon }) => (
              <DropdownMenuRadioItem
                key={value}
                value={value}
                closeOnClick={false}
                className="cursor-pointer gap-2 py-1.5"
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          onClick={handleLogout}
          className="cursor-pointer gap-2 py-1.5"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
