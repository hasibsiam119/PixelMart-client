"use client"

import type { ReactNode } from "react"

import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { adminNav } from "@/components/dashboard/navConfig"

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <DashboardShell role="admin" navItems={adminNav}>
        {children}
      </DashboardShell>
    </ProtectedRoute>
  )
}
