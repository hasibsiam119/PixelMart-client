"use client"

import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { Accordion } from "@base-ui/react/accordion"
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  HeartHandshake,
  Mail,
  MessagesSquare,
  Phone,
  Plus,
  ShoppingBag,
  Store,
  Wrench,
} from "lucide-react"

import { GitHubIcon } from "@/components/icons/social-icons"
import { Reveal } from "@/components/shared/Reveal"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

const SUPPORT_EMAIL = siteConfig.contact.email
const SUPPORT_PHONE = siteConfig.contact.phone
const SUPPORT_PHONE_HREF = `tel:${SUPPORT_PHONE.replace(/[^\d+]/g, "")}`
const CREATOR_GITHUB_URL = "https://github.com/hasibsiam119"
const CREATOR_GITHUB_HANDLE = "@hasibsiam119"

const contactCards = [
  {
    title: "General Inquiries",
    description:
      "Questions about PixelMart, our marketplace or how everything works? Send us a message and we'll point you in the right direction.",
    icon: MessagesSquare,
    tone: "bg-primary/10 text-primary",
    subject: "General Inquiry",
  },
  {
    title: "Buyer Support",
    description:
      "Need a hand with a purchase, payment or download? Reach out and we'll help you get back to your files.",
    icon: ShoppingBag,
    tone: "bg-accent/15 text-accent-foreground",
    subject: "Buyer Support",
  },
  {
    title: "Seller Support",
    description:
      "Have a question about selling on PixelMart, your store or product listings? Get in touch with the team.",
    icon: Store,
    tone: "bg-highlight/60 text-foreground",
    subject: "Seller Support",
  },
  {
    title: "Technical Support",
    description:
      "Run into a bug, broken page or technical issue on the site? Let us know what happened and we'll take a look.",
    icon: Wrench,
    tone: "bg-foreground/10 text-foreground",
    subject: "Technical Support",
  },
] as const

const contactMethods = [
  {
    title: "Email",
    value: SUPPORT_EMAIL,
    description:
      "Our main support inbox for general questions, buyer and seller help, and technical issues.",
    href: `mailto:${SUPPORT_EMAIL}`,
    icon: Mail,
    tone: "bg-primary/10 text-primary",
    external: false,
    avatar: null,
  },
  {
    title: "Phone",
    value: SUPPORT_PHONE,
    description:
      "Prefer to call? Reach our support line for help with PixelMart questions and issues.",
    href: SUPPORT_PHONE_HREF,
    icon: Phone,
    tone: "bg-accent/15 text-accent-foreground",
    external: false,
    avatar: null,
  },
  {
    title: "GitHub",
    value: CREATOR_GITHUB_HANDLE,
    description:
      "Explore projects and experiments by PixelMart's creator, Hasibul Hasan Siam, on GitHub.",
    href: CREATOR_GITHUB_URL,
    icon: GitHubIcon,
    tone: "bg-highlight/60 text-foreground",
    external: true,
    avatar: {
      src: "/hasibsiam.jpg",
      alt: "Hasibul Hasan Siam, creator of PixelMart",
    },
  },
] as const

const faqs = [
  {
    id: "purchase",
    question: "How can I purchase products on PixelMart?",
    answer: (
      <>
        Create an account or sign in, then browse the{" "}
        <Link
          href="/explore"
          className="font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary"
        >
          Explore page
        </Link>{" "}
        and add what you need to your cart. Checkout is handled securely through
        Stripe, and every payment is verified on our server before your files
        are unlocked.
      </>
    ),
  },
  {
    id: "become-seller",
    question: "How can I become a seller?",
    answer: (
      <>
        Sign in and open the{" "}
        <Link
          href="/become-a-seller"
          className="font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary"
        >
          Become a Seller
        </Link>{" "}
        page to submit an application with your store name, a short
        description, phone number, product types and an optional portfolio link.
        An admin reviews each application; once approved, your account gets
        access to the seller dashboard. New products are also reviewed by an
        admin before they appear in Explore.
      </>
    ),
  },
  {
    id: "downloads",
    question: "Where can I access my purchased products?",
    answer:
      "Your purchases live in your buyer dashboard. Use Purchases to view your order history or Downloads to get your files. For security, download links expire after a short time — simply return to Downloads whenever you need a fresh link.",
  },
  {
    id: "technical-problem",
    question: "What should I do if I experience a technical problem?",
    answer: (
      <>
        If a page or download isn&apos;t working, try refreshing first or
        generating a fresh download link from your Downloads page. If the issue
        continues, email us at{" "}
        <a
          href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Technical Support")}`}
          className="font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary"
        >
          {SUPPORT_EMAIL}
        </a>{" "}
        with a short description of what happened and any relevant order
        details.
      </>
    ),
  },
  {
    id: "account-help",
    question: "How can I get help with my account?",
    answer: (
      <>
        You can sign in with your email and password or continue with Google.
        If you&apos;re having trouble accessing your account or need help with
        account details, email{" "}
        <a
          href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Account Help")}`}
          className="font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary"
        >
          {SUPPORT_EMAIL}
        </a>{" "}
        and we&apos;ll help you sort it out.
      </>
    ),
  },
] as const

function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
      {children}
    </span>
  )
}

export function ContactPageContent() {
  return (
    <>
      {/* Hero */}
      <section
        aria-labelledby="contact-hero-heading"
        className="section-y relative isolate overflow-hidden"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-24 size-80 rounded-full bg-primary/15 blur-3xl sm:size-96" />
          <div className="absolute top-1/4 -right-24 size-80 rounded-full bg-accent/15 blur-3xl sm:size-96" />
          <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-highlight/25 blur-3xl" />
          <div
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(20, 18, 43, 0.12) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              maskImage:
                "radial-gradient(ellipse at center, black, transparent 75%)",
              WebkitMaskImage:
                "radial-gradient(ellipse at center, black, transparent 75%)",
            }}
          />
        </div>

        <div className="container relative z-10">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-primary uppercase shadow-sm">
                <MessagesSquare
                  className="size-3.5 text-accent"
                  aria-hidden="true"
                />
                Contact PixelMart
              </span>
            </Reveal>

            <Reveal delay={0.06}>
              <h1
                id="contact-hero-heading"
                className="mt-5 text-4xl leading-[1.06] sm:text-5xl xl:text-6xl"
              >
                Let&apos;s Get in <span className="text-primary">Touch.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Have a question or need assistance? We&apos;re always happy to
                hear from you. Find the right way to connect with us.
              </p>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="h-12 w-full sm:w-auto"
                  render={<a href={`mailto:${SUPPORT_EMAIL}`} />}
                  nativeButton={false}
                >
                  <Mail data-icon="inline-start" aria-hidden="true" />
                  Email Support
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 w-full sm:w-auto"
                  render={<a href="#faq" />}
                  nativeButton={false}
                >
                  Read FAQs
                  <ChevronDown data-icon="inline-end" aria-hidden="true" />
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section
        aria-labelledby="contact-info-heading"
        className="section-y relative overflow-hidden border-y border-border/70 bg-card/40"
      >
        <div className="container">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <SectionEyebrow>Contact Information</SectionEyebrow>
              <h2 id="contact-info-heading" className="mt-5">
                Reach the Right Team
              </h2>
              <p className="mt-4 text-base text-muted-foreground sm:text-lg">
                Whether you&apos;re buying, selling or just getting started,
                here&apos;s where to send your question.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4 lg:gap-6">
            {contactCards.map((card, index) => {
              const Icon = card.icon

              return (
                <Reveal key={card.title} delay={(index % 4) * 0.06}>
                  <article className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:border-primary/40 hover:shadow-[0_18px_40px_-24px_rgba(20,18,43,0.35)] motion-safe:hover:-translate-y-1">
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={cn(
                          "flex size-12 items-center justify-center rounded-xl transition-transform duration-300 motion-safe:group-hover:scale-105",
                          card.tone
                        )}
                      >
                        <Icon className="size-6" aria-hidden="true" />
                      </div>
                      <span
                        aria-hidden="true"
                        className="font-heading text-xs font-bold tracking-[0.18em] text-muted-foreground/60"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className="mt-5 text-xl leading-snug">{card.title}</h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {card.description}
                    </p>

                    <div className="mt-6 border-t border-border/80 pt-4">
                      <a
                        href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(card.subject)}`}
                        aria-label={`Email PixelMart ${card.title}`}
                        className="inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-primary transition-colors duration-200 outline-none hover:text-primary/80 focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        Email support
                        <ArrowUpRight
                          className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Contact Methods */}
      <section
        aria-labelledby="contact-methods-heading"
        className="section-y relative overflow-hidden"
      >
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16">
            <Reveal>
              <SectionEyebrow>Contact Methods</SectionEyebrow>
              <h2 id="contact-methods-heading" className="mt-5">
                Choose What Works for You
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Choose the channel that suits you best. These are the official
                ways to reach PixelMart.
              </p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                For order-specific questions, emailing us from the address
                linked to your account helps us assist you faster.
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <ul className="space-y-4">
                {contactMethods.map((method) => {
                  const Icon = method.icon

                  return (
                    <li key={method.title}>
                      <a
                        href={method.href}
                        {...(method.external
                          ? {
                              target: "_blank",
                              rel: "noopener noreferrer",
                            }
                          : {})}
                        className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-200 outline-none hover:border-primary/40 hover:shadow-[0_18px_40px_-26px_rgba(20,18,43,0.35)] focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-5 sm:p-5"
                      >
                        {method.avatar ? (
                          <span className="relative shrink-0 transition-transform duration-300 motion-safe:group-hover:scale-105">
                            <span className="relative block size-12 overflow-hidden rounded-xl border border-border bg-muted shadow-sm">
                              <Image
                                src={method.avatar.src}
                                alt={method.avatar.alt}
                                width={96}
                                height={96}
                                sizes="48px"
                                className="size-full object-cover"
                              />
                            </span>
                            <span
                              aria-hidden="true"
                              className="absolute -right-1.5 -bottom-1.5 flex size-5.5 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm"
                            >
                              <Icon className="size-3" />
                            </span>
                          </span>
                        ) : (
                          <span
                            className={cn(
                              "flex size-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 motion-safe:group-hover:scale-105",
                              method.tone
                            )}
                          >
                            <Icon className="size-5.5" aria-hidden="true" />
                          </span>
                        )}

                        <span className="min-w-0 flex-1">
                          <span className="block font-heading text-lg leading-snug font-bold tracking-tight text-foreground">
                            {method.title}
                            {method.external ? (
                              <span className="sr-only"> (opens in a new tab)</span>
                            ) : null}
                          </span>
                          <span className="mt-1 block text-sm font-semibold break-all text-primary">
                            {method.value}
                          </span>
                          <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">
                            {method.description}
                          </span>
                        </span>

                        <span
                          aria-hidden="true"
                          className="hidden size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-all duration-200 group-hover:border-primary/40 group-hover:text-primary sm:flex"
                        >
                          <ArrowUpRight className="size-4" />
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="section-y relative scroll-mt-24 overflow-hidden border-y border-border/70 bg-card/40"
      >
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <SectionEyebrow>FAQ</SectionEyebrow>
              <h2 id="faq-heading" className="mt-5">
                Frequently Asked Questions
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                Quick answers to common questions about buying, selling and
                using PixelMart.
              </p>

              <div className="mt-7 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                <div className="flex items-start gap-3.5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Mail className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-heading text-base font-bold">
                      Still need a hand?
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      Send us a message and we&apos;ll help you out.
                    </p>
                    <a
                      href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("PixelMart Support")}`}
                      className="mt-2 inline-block rounded-sm text-sm font-semibold break-all text-primary underline-offset-4 transition-colors outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {SUPPORT_EMAIL}
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <Accordion.Root className="space-y-3">
                {faqs.map((faq, index) => (
                  <Accordion.Item
                    key={faq.id}
                    value={faq.id}
                    className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-colors duration-200 data-open:border-primary/35"
                  >
                    <Accordion.Header className="m-0">
                      <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-200 outline-none hover:bg-primary/[0.03] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary sm:px-6 sm:py-5">
                        <span className="flex min-w-0 items-center gap-3.5">
                          <span
                            aria-hidden="true"
                            className="font-heading text-xs font-bold tracking-[0.14em] text-primary/50"
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="font-heading text-base leading-snug font-bold tracking-tight text-foreground sm:text-lg">
                            {faq.question}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-all duration-300 group-data-panel-open:rotate-45 group-data-panel-open:border-primary/40 group-data-panel-open:bg-primary/10 group-data-panel-open:text-primary"
                        >
                          <Plus className="size-4" />
                        </span>
                      </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Panel className="h-[var(--accordion-panel-height)] overflow-hidden transition-[height] duration-300 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
                      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                        <p className="border-t border-border/70 pt-4 text-sm leading-relaxed text-muted-foreground">
                          {faq.answer}
                        </p>
                      </div>
                    </Accordion.Panel>
                  </Accordion.Item>
                ))}
              </Accordion.Root>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section
        aria-labelledby="contact-cta-heading"
        className="relative overflow-hidden pb-16 md:pb-24"
      >
        <div className="container">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-surface-dark px-6 py-12 text-white shadow-xl sm:px-10 sm:py-16 lg:px-16 lg:py-20 dark:bg-linear-to-br dark:from-surface-dark-raised dark:to-surface-dark-deep dark:ring-1 dark:ring-white/10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                <div className="absolute -top-24 -right-20 size-72 rounded-full bg-primary/40 blur-3xl dark:bg-primary/25" />
                <div className="absolute -bottom-28 -left-16 size-72 rounded-full bg-accent/25 blur-3xl dark:bg-accent/20" />
                <div className="absolute top-1/2 left-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-highlight/10 blur-3xl" />
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle, rgba(250, 248, 245, 0.65) 1px, transparent 1px)",
                    backgroundSize: "20px 20px",
                    maskImage:
                      "radial-gradient(ellipse at 50% 45%, black, transparent 72%)",
                    WebkitMaskImage:
                      "radial-gradient(ellipse at 50% 45%, black, transparent 72%)",
                  }}
                />
              </div>

              <div className="relative z-10 mx-auto max-w-3xl text-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-highlight px-3 py-1 text-xs font-semibold tracking-wide text-surface-dark uppercase">
                  <HeartHandshake className="size-3.5" aria-hidden="true" />
                  Let&apos;s Get Started
                </span>

                <h2
                  id="contact-cta-heading"
                  className="mt-6 text-4xl text-white sm:text-5xl lg:text-6xl"
                >
                  We&apos;re Here to Help.
                </h2>

                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
                  Whether you&apos;re a buyer, seller, or just exploring
                  PixelMart, we&apos;re happy to help you have a better
                  experience.
                </p>

                <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                  <Button
                    size="lg"
                    className="h-12 w-full sm:w-auto"
                    render={<Link href="/explore" />}
                    nativeButton={false}
                  >
                    Explore Products
                    <ArrowRight data-icon="inline-end" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 w-full border-white/15 bg-white/5 text-white hover:border-white/30 hover:bg-white/10 hover:text-white sm:w-auto"
                    render={<Link href="/about" />}
                    nativeButton={false}
                  >
                    About PixelMart
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
