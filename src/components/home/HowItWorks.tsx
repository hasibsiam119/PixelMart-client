"use client"

import Link from "next/link"
import { motion, useReducedMotion, type Variants } from "motion/react"
import { ArrowRight, CreditCard, Download, Search, ShoppingCart } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Four simple steps from browsing to downloading.
const steps = [
  {
    number: "01",
    title: "Browse",
    description:
      "Explore templates, UI kits, source code, graphics and more from verified creators.",
    icon: Search,
    iconClass:
      "bg-card bg-linear-to-br from-primary/20 to-primary/5 text-primary",
  },
  {
    number: "02",
    title: "Choose",
    description:
      "Check price, file type, ratings and reviews, then add your pick to checkout.",
    icon: ShoppingCart,
    iconClass:
      "bg-card bg-linear-to-br from-accent/25 to-accent/5 text-foreground",
  },
  {
    number: "03",
    title: "Pay Securely",
    description: "Pay with Stripe. We verify every payment on our server.",
    icon: CreditCard,
    iconClass:
      "bg-card bg-linear-to-br from-foreground/15 to-foreground/5 text-foreground",
  },
  {
    number: "04",
    title: "Download",
    description:
      "Your file unlocks instantly. Download it any time from your dashboard.",
    icon: Download,
    iconClass:
      "bg-card bg-linear-to-br from-highlight/70 to-highlight/20 text-foreground",
  },
]

const headerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

const stepsContainerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
}

export function HowItWorks() {
  const prefersReducedMotion = useReducedMotion()

  // Fade + slide up when scrolled into view; skipped for reduced motion.
  const fadeUp: Variants = prefersReducedMotion
    ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
    : {
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
        },
      }

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="section-y relative overflow-hidden"
    >
      <div className="container">
        {/* Section heading */}
        <motion.div
          variants={headerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          className="mx-auto max-w-2xl text-center"
        >
          <motion.h2 id="how-it-works-heading" variants={fadeUp}>
            How It Works
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-4 text-base text-muted-foreground sm:text-lg"
          >
            From first click to instant download in four simple steps.
          </motion.p>
        </motion.div>

        {/* Steps: vertical timeline on mobile, 4 columns on desktop */}
        <motion.ol
          variants={stepsContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="relative mt-12 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-4 lg:gap-6"
        >
          {/* Dashed connector behind the icons (desktop only) */}
          <span
            aria-hidden="true"
            className="absolute top-8 right-[12.5%] left-[12.5%] hidden border-t-2 border-dashed border-border lg:block"
          />

          {steps.map((step, index) => {
            const Icon = step.icon

            return (
              <motion.li
                key={step.number}
                variants={fadeUp}
                className="group relative flex gap-5 lg:flex-col lg:items-center lg:gap-0 lg:text-center"
              >
                {/* Dashed connector to the next step (mobile only) */}
                {index < steps.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-8 -bottom-[72px] left-8 z-0 border-l-2 border-dashed border-border lg:hidden"
                  />
                ) : null}

                {/* Icon circle */}
                <div className="relative z-10 shrink-0">
                  <div
                    className={cn(
                      "flex size-16 items-center justify-center rounded-full border border-border shadow-sm",
                      step.iconClass
                    )}
                  >
                    <Icon
                      className="size-7 transition-transform duration-300 motion-safe:group-hover:scale-110"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Step number, title and description */}
                <div className="min-w-0 flex-1">
                  <span
                    aria-hidden="true"
                    className="font-heading block text-4xl leading-none font-bold tracking-tight text-primary/20 sm:text-5xl"
                  >
                    {step.number}
                  </span>
                  <h3 className="mt-2 text-xl leading-snug lg:mt-3">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </motion.li>
            )
          })}
        </motion.ol>

        {/* Centered call to action */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.5 }}
          className="mt-12 flex justify-center lg:mt-14"
        >
          <Button
            size="lg"
            className="h-12"
            render={<Link href="/explore" />}
            nativeButton={false}
          >
            Start Exploring
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
