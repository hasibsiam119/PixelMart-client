"use client"

import type { ReactNode } from "react"

import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { buyerNav } from "@/components/dashboard/navConfig"

export default function BuyerLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={["buyer"]}>
      <DashboardShell role="buyer" navItems={buyerNav}>
        {children}
      </DashboardShell>
    </ProtectedRoute>
  )
}
