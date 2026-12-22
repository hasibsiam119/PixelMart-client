"use client"

import type { ReactNode } from "react"
import { LoaderCircle } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { Logo } from "@/components/layout/Logo"

type AuthCardProps = {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
}

/** Centered card shared by the Login and Register pages. */
export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <section className="section-y">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-col items-center text-center">
            <Logo />
            <h1 className="mt-6 text-3xl leading-tight">{title}</h1>
            {subtitle ? (
              <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>

          <div className="mt-6">{children}</div>

          {footer ? (
            <div className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
              {footer}
            </div>
          ) : null}
        </motion.div>
      </div>
    </section>
  )
}

type AuthLoadingProps = {
  message?: string
}

/** Centered spinner shown while we check the session or redirect. */
export function AuthLoading({
  message = "Checking your session...",
}: AuthLoadingProps) {
  return (
    <section className="section-y">
      <div className="container flex justify-center">
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center gap-3 text-sm text-muted-foreground"
        >
          <LoaderCircle
            className="size-8 animate-spin text-primary"
            aria-hidden="true"
          />
          <span>{message}</span>
        </div>
      </div>
    </section>
  )
}
