import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthLoading } from "@/components/auth/AuthCard"
import { LoginForm } from "@/components/auth/LoginForm"

export const metadata: Metadata = {
  title: "Login",
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <LoginForm />
    </Suspense>
  )
}
