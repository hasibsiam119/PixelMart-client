"use client"

import type { ReactNode } from "react"

import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { sellerNav } from "@/components/dashboard/navConfig"

export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <DashboardShell role="seller" navItems={sellerNav}>
        {children}
      </DashboardShell>
    </ProtectedRoute>
  )
}
