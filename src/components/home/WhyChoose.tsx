"use client"

import { motion, useReducedMotion, type Variants } from "motion/react"
import { Download, Eye, ShieldCheck, Store } from "lucide-react"

import { cn } from "@/lib/utils"

// Four reasons to buy and sell on PixelMart.
const features = [
  {
    title: "Secure Purchases",
    description:
      "Pay safely with Stripe. Every payment is verified on our server before your download unlocks.",
    icon: ShieldCheck,
    iconClass: "bg-primary/10 text-primary",
  },
  {
    title: "Instant Downloads",
    description:
      "Get your files right after payment. Download any time from your dashboard with a secure private link.",
    icon: Download,
    iconClass: "bg-accent/15 text-accent-foreground",
  },
  {
    title: "Creator-Friendly Tools",
    description:
      "Sellers get a simple dashboard to upload products, track sales and keep 90% of every sale.",
    icon: Store,
    iconClass: "bg-highlight/50 text-foreground",
  },
  {
    title: "Transparent Product Info",
    description:
      "See clear pricing, file types, ratings and verified buyer reviews before you buy.",
    icon: Eye,
    iconClass: "bg-foreground/10 text-foreground",
  },
]

const headerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

const cardContainerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
}

export function WhyChoose() {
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
      aria-labelledby="why-choose-heading"
      className="section-y relative isolate overflow-hidden"
    >
      {/* Subtle background: soft blobs + faint dot pattern */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute top-10 -right-24 size-64 rounded-full bg-primary/10 blur-3xl sm:size-80" />
        <div className="absolute -bottom-20 -left-24 size-64 rounded-full bg-accent/10 blur-3xl sm:size-80" />
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(20, 18, 43, 0.14) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            maskImage:
              "radial-gradient(ellipse at 50% 40%, black, transparent 70%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 50% 40%, black, transparent 70%)",
          }}
        />
      </div>

      <div className="container relative z-10">
        {/* Section heading */}
        <motion.div
          variants={headerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          className="mx-auto max-w-2xl text-center"
        >
          <motion.h2 id="why-choose-heading" variants={fadeUp}>
            Why Choose PixelMart
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-4 text-base text-muted-foreground sm:text-lg"
          >
            Everything you need to buy and sell digital products with
            confidence.
          </motion.p>
        </motion.div>

        {/* Feature cards */}
        <motion.div
          variants={cardContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-6"
        >
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <motion.article
                key={feature.title}
                variants={fadeUp}
                className="group h-full rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_rgba(20,18,43,0.35)] motion-safe:hover:-translate-y-1"
              >
                {/* Icon in a tinted rounded square */}
                <div
                  className={cn(
                    "flex size-12 items-center justify-center rounded-xl transition-transform duration-300 motion-safe:group-hover:scale-110",
                    feature.iconClass
                  )}
                >
                  <Icon className="size-6" aria-hidden="true" />
                </div>

                <h3 className="mt-5 text-xl leading-snug">{feature.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </motion.article>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
