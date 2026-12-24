"use client"

import { useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { LoaderCircle } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { validateEmail } from "@/lib/validators"

export function Newsletter() {
  const prefersReducedMotion = useReducedMotion()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const emailRef = useRef<HTMLInputElement>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (loading) return

    const message = validateEmail(email)
    if (message) {
      setError(message)
      emailRef.current?.focus()
      return
    }

    setError("")
    setLoading(true)

    // TODO: Replace this short delay with a real newsletter API call later.
    await new Promise((resolve) => setTimeout(resolve, 600))

    toast.success("Thanks for subscribing! Check your inbox for updates.")
    setEmail("")
    setLoading(false)
  }

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="section-y relative overflow-hidden"
    >
      <div className="container">
        <motion.div
          initial={{
            opacity: prefersReducedMotion ? 1 : 0,
            y: prefersReducedMotion ? 0 : 24,
          }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl bg-surface-dark px-6 py-10 text-white shadow-xl dark:bg-linear-to-br dark:from-surface-dark-raised dark:to-surface-dark-glow dark:ring-1 dark:ring-white/10 sm:px-10 sm:py-12 lg:px-14 lg:py-16"
        >
          {/* Soft brand blobs + subtle dot pattern */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 -right-20 size-72 rounded-full bg-primary/45 blur-3xl dark:bg-primary/25" />
            <div className="absolute -bottom-28 -left-16 size-72 rounded-full bg-accent/30 blur-3xl dark:bg-accent/20" />
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "radial-gradient(circle, rgba(250, 248, 245, 0.6) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
                maskImage:
                  "radial-gradient(ellipse at 80% 20%, black, transparent 70%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse at 80% 20%, black, transparent 70%)",
              }}
            />
          </div>

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-12">
            {/* Left / top: badge, heading and subtext */}
            <div>
              <span className="inline-flex items-center rounded-full bg-highlight px-3 py-1 text-xs font-semibold tracking-wide text-surface-dark uppercase">
                Newsletter
              </span>
              <h2 id="newsletter-heading" className="mt-5 text-white">
                Get fresh assets in your inbox
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/70 sm:text-base">
                New products, creator spotlights and exclusive deals. No spam,
                unsubscribe any time.
              </p>
            </div>

            {/* Right / bottom: signup form */}
            <form onSubmit={handleSubmit} noValidate className="w-full">
              <Label htmlFor="newsletter-email" className="sr-only">
                Email address
              </Label>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  ref={emailRef}
                  id="newsletter-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (error) setError("")
                  }}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "newsletter-email-error" : undefined}
                  disabled={loading}
                  className="h-12 flex-1 rounded-full border-white/20 bg-white/10 px-5 text-base text-white placeholder:text-white/60 focus-visible:border-highlight focus-visible:ring-highlight/30 aria-invalid:border-accent aria-invalid:ring-accent/25 dark:focus-visible:border-primary dark:focus-visible:ring-primary/60 md:text-base"
                />

                <Button
                  type="submit"
                  size="lg"
                  className="h-12 shrink-0 px-6 dark:bg-[#6c47ff] dark:text-white dark:hover:bg-highlight dark:hover:text-surface-dark dark:focus-visible:ring-highlight/50"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <LoaderCircle className="animate-spin" aria-hidden="true" />
                      Subscribing...
                    </>
                  ) : (
                    "Subscribe"
                  )}
                </Button>
              </div>

              {error ? (
                <p
                  id="newsletter-email-error"
                  role="alert"
                  className="mt-2 text-sm text-accent"
                >
                  {error}
                </p>
              ) : null}

              <p className="mt-3 text-xs text-white/60 sm:text-sm">
                We respect your privacy. Read our{" "}
                <Link
                  href="/privacy-policy"
                  className="rounded-sm font-semibold text-white underline decoration-highlight decoration-2 underline-offset-4 transition-colors outline-none hover:text-highlight focus-visible:ring-2 focus-visible:ring-highlight"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
