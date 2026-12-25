"use client"

import type { ReactNode } from "react"

import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { SellerApprovedGuard } from "@/components/auth/SellerApprovedGuard"
import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { sellerNav } from "@/components/dashboard/navConfig"

export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <SellerApprovedGuard>
        <DashboardShell role="seller" navItems={sellerNav}>
          {children}
        </DashboardShell>
      </SellerApprovedGuard>
    </ProtectedRoute>
  )
}
