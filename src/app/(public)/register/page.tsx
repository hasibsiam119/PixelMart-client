import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthLoading } from "@/components/auth/AuthCard"
import { RegisterForm } from "@/components/auth/RegisterForm"

export const metadata: Metadata = {
  title: "Register",
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthLoading />}>
      <RegisterForm />
    </Suspense>
  )
}
