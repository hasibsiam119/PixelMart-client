"use client"

import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Code2,
  Compass,
  Database,
  Download,
  Dumbbell,
  GraduationCap,
  HeartHandshake,
  Layers,
  Lightbulb,
  LineChart,
  Mail,
  Monitor,
  Quote,
  Server,
  ShieldCheck,
 
  Sprout,
  Store,
  Target,
  Wrench,
} from "lucide-react"

import { GitHubIcon } from "@/components/icons/social-icons"
import { Reveal } from "@/components/shared/Reveal"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

const GITHUB_URL = "https://github.com/hasibsiam119"

const pixelMartHighlights = [
  {
    title: "Discover digital products",
    description:
      "Browse website templates, UI kits, source code, graphics, illustrations, e-books and software in one organized marketplace.",
    icon: Compass,
    tone: "bg-primary/10 text-primary",
  },
  {
    title: "Support independent creators",
    description:
      "Every purchase supports the creators behind the work, helping them keep building and sharing useful digital products.",
    icon: HeartHandshake,
    tone: "bg-accent/15 text-accent-foreground",
  },
  {
    title: "Become a seller",
    description:
      "Create a seller profile, upload your digital products and reach buyers looking for ready-to-use assets.",
    icon: Store,
    tone: "bg-highlight/60 text-foreground",
  },
  {
    title: "Secure purchasing experience",
    description:
      "Payments are handled through Stripe and verified on our server, so buyers can shop with confidence.",
    icon: ShieldCheck,
    tone: "bg-foreground/10 text-foreground",
  },
  {
    title: "Convenient product downloads",
    description:
      "Once payment is verified, files unlock instantly and stay available from your dashboard whenever you need them.",
    icon: Download,
    tone: "bg-primary/10 text-primary",
  },
] as const

const interests = [
  { label: "Learning programming", icon: Lightbulb },
  { label: "Exploring modern web technologies", icon: Layers },
  { label: "Building practical applications", icon: Blocks },
  { label: "Solving real-world problems with technology", icon: Target },
] as const

const techCategories = [
  {
    title: "Frontend",
    description: "Interfaces, interactions and responsive layouts.",
    icon: Monitor,
    tone: "bg-primary/10 text-primary",
    chipTone: "bg-primary/10 text-primary",
    span: "md:col-span-2 lg:col-span-7",
    watermark: "text-primary/5",
    skills: [
      { name: "HTML", abbr: "HT" },
      { name: "CSS", abbr: "CS" },
      { name: "JavaScript", abbr: "JS" },
      { name: "React.js", abbr: "RE" },
      { name: "Next.js", abbr: "NX" },
      { name: "TypeScript", abbr: "TS" },
      { name: "Tailwind CSS", abbr: "TW" },
    ],
  },
  {
    title: "Backend",
    description: "Server logic and application APIs.",
    icon: Server,
    tone: "bg-accent/15 text-accent-foreground",
    chipTone: "bg-accent/15 text-accent-foreground",
    span: "lg:col-span-5",
    watermark: "text-accent/5",
    skills: [
      { name: "Node.js", abbr: "ND" },
      { name: "Express.js", abbr: "EX" },
    ],
  },
  {
    title: "Database",
    description: "Storing and working with application data.",
    icon: Database,
    tone: "bg-highlight/60 text-foreground",
    chipTone: "bg-highlight/70 text-foreground",
    span: "lg:col-span-4",
    watermark: "text-highlight/15",
    skills: [{ name: "MongoDB", abbr: "MG" }],
  },
  {
    title: "Tools & Services",
    description: "Version control, authentication, payments and storage.",
    icon: Wrench,
    tone: "bg-foreground/10 text-foreground",
    chipTone: "bg-foreground/10 text-foreground",
    span: "md:col-span-2 lg:col-span-8",
    watermark: "text-foreground/5",
    skills: [
      { name: "Git", abbr: "GT" },
      { name: "GitHub", abbr: "GH" },
      { name: "Stripe", abbr: "ST" },
      { name: "Supabase", abbr: "SB" },
      { name: "Better Auth", abbr: "BA" },
    ],
  },
] as const

const projects = [
  {
    name: "PixelMart",
    category: "Marketplace",
    description:
      "A digital product marketplace designed to connect creators and buyers through a simple, convenient platform.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "MongoDB"],
    stage: "bg-linear-to-br from-primary/15 via-card to-accent/10",
    mock: PixelMartMock,
  },
  {
    name: "FitLog",
    category: "Fitness",
    description:
      "A fitness and workout planning application for organizing workouts and staying consistent with a fitness routine.",
    tags: ["React.js", "TypeScript", "Tailwind CSS"],
    stage: "bg-linear-to-br from-accent/15 via-card to-highlight/20",
    mock: FitLogMock,
  },
  {
    name: "Bangla News 24",
    category: "News",
    description:
      "A Bangla news platform built to present news stories in a clean, readable online experience.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    stage: "bg-linear-to-br from-highlight/35 via-card to-primary/10",
    mock: BanglaNewsMock,
  },
  {
    name: "Bazar-dor",
    category: "Market Prices",
    description:
      "A market price information platform for finding and following everyday market prices.",
    tags: ["Node.js", "Express.js", "MongoDB"],
    stage: "bg-linear-to-br from-primary/10 via-card to-highlight/25",
    mock: BazarDorMock,
  },
] as const

function SectionEyebrow({
  children,
  tone = "light",
}: {
  children: ReactNode
  tone?: "light" | "dark"
}) {
  if (tone === "dark") {
    return (
      <span className="inline-flex items-center rounded-full bg-highlight px-3 py-1 text-xs font-semibold tracking-wide text-surface-dark uppercase">
        {children}
      </span>
    )
  }

  return (
    <span className="inline-flex items-center rounded-full border border-primary/15 bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">
      {children}
    </span>
  )
}

function PixelMartMock() {
  const tiles = [
    "bg-linear-to-br from-primary via-primary/85 to-accent",
    "bg-linear-to-br from-accent via-accent/75 to-highlight",
    "bg-linear-to-br from-highlight via-highlight/75 to-primary/70",
  ]

  return (
    <div className="w-full max-w-[290px] rounded-2xl border border-border bg-card shadow-[0_18px_40px_-24px_rgba(20,18,43,0.35)] transition-transform duration-500 motion-safe:group-hover:-translate-y-1">
      <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
        <span className="size-1.5 rounded-full bg-accent" />
        <span className="size-1.5 rounded-full bg-highlight" />
        <span className="size-1.5 rounded-full bg-primary/60" />
        <span className="ml-2 h-2 flex-1 rounded-full bg-muted" />
      </div>

      <div className="p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="h-2.5 w-16 rounded-full bg-foreground/80" />
          <div className="h-4 w-10 rounded-full bg-primary" />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {tiles.map((tile, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-lg border border-border bg-background"
            >
              <div className={cn("h-10", tile)} />
              <div className="space-y-1 p-1.5">
                <div className="h-1 w-4/5 rounded-full bg-foreground/60" />
                <div className="h-1 w-2/3 rounded-full bg-muted-foreground/30" />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between rounded-lg bg-primary/10 px-2.5 py-2">
          <div className="space-y-1">
            <div className="h-1.5 w-14 rounded-full bg-primary/60" />
            <div className="h-1 w-10 rounded-full bg-primary/25" />
          </div>
          <div className="h-5 w-12 rounded-full bg-primary" />
        </div>
      </div>
    </div>
  )
}

function FitLogMock() {
  const bars = [45, 70, 35, 85, 60, 75, 50]

  return (
    <div className="w-full max-w-[280px] rounded-2xl border border-border bg-card p-3.5 shadow-[0_18px_40px_-24px_rgba(20,18,43,0.35)] transition-transform duration-500 motion-safe:group-hover:-translate-y-1">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-accent/15 text-accent-foreground">
            <Activity className="size-3.5" aria-hidden="true" />
          </div>
          <div>
            <div className="h-2 w-14 rounded-full bg-foreground/75" />
            <div className="mt-1 h-1 w-10 rounded-full bg-muted-foreground/30" />
          </div>
        </div>
        <div className="size-6 rounded-full border-2 border-highlight bg-highlight/40" />
      </div>

      <div className="mt-4 grid grid-cols-[1fr_auto] items-center gap-3">
        <div className="rounded-xl border border-border bg-background p-2.5">
          <div className="flex h-16 items-end gap-1.5">
            {bars.map((height, index) => (
              <div
                key={index}
                className={cn(
                  "w-full rounded-full",
                  index === 3 ? "bg-accent" : "bg-primary/25"
                )}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between">
            {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
              <span
                key={`${day}-${index}`}
                className="text-[8px] font-semibold text-muted-foreground"
              >
                {day}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <div
            className="flex size-16 items-center justify-center rounded-full p-1.5"
            style={{
              background:
                "conic-gradient(var(--primary) 0 68%, var(--muted) 68% 100%)",
            }}
          >
            <div className="flex size-full items-center justify-center rounded-full bg-card">
              <Dumbbell className="size-4 text-primary" aria-hidden="true" />
            </div>
          </div>
          <div className="h-1.5 w-10 rounded-full bg-muted-foreground/30" />
        </div>
      </div>

      <div className="mt-3 space-y-1.5">
        <div className="flex items-center gap-2 rounded-lg bg-accent/10 px-2.5 py-2">
          <span className="size-2 rounded-full bg-accent" />
          <span className="h-1.5 flex-1 rounded-full bg-foreground/30" />
          <span className="h-3 w-8 rounded-full bg-accent/40" />
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-primary/5 px-2.5 py-2">
          <span className="size-2 rounded-full bg-primary/60" />
          <span className="h-1.5 flex-1 rounded-full bg-foreground/20" />
        </div>
      </div>
    </div>
  )
}

function BanglaNewsMock() {
  return (
    <div className="w-full max-w-[300px] overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_40px_-24px_rgba(20,18,43,0.35)] transition-transform duration-500 motion-safe:group-hover:-translate-y-1">
      <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-md bg-accent font-heading text-[10px] font-bold text-white">
            24
          </span>
          <span className="font-heading text-xs font-bold text-foreground">
            Bangla News 24
          </span>
        </div>
        <div className="flex gap-1">
          <span className="h-1.5 w-6 rounded-full bg-primary/50" />
          <span className="h-1.5 w-4 rounded-full bg-muted-foreground/30" />
          <span className="h-1.5 w-5 rounded-full bg-muted-foreground/30" />
        </div>
      </div>

      <div className="grid grid-cols-[1.15fr_0.85fr] gap-3 p-3">
        <div>
          <div className="flex aspect-[4/3] flex-col justify-end rounded-lg bg-linear-to-br from-primary via-primary/85 to-accent p-2.5">
            <div className="h-2 w-5/6 rounded-full bg-white/85" />
            <div className="mt-1.5 h-2 w-2/3 rounded-full bg-white/55" />
          </div>
          <div className="mt-2 space-y-1.5">
            <div className="h-2 w-full rounded-full bg-foreground/75" />
            <div className="h-2 w-4/5 rounded-full bg-foreground/40" />
            <div className="h-1.5 w-3/5 rounded-full bg-muted-foreground/30" />
          </div>
        </div>

        <div className="space-y-2.5">
          {[0, 1, 2].map((item) => (
            <div key={item} className="flex gap-2">
              <div
                className={cn(
                  "h-10 w-12 shrink-0 rounded-md",
                  item === 0
                    ? "bg-highlight/70"
                    : item === 1
                      ? "bg-accent/25"
                      : "bg-primary/20"
                )}
              />
              <div className="flex-1 space-y-1 py-0.5">
                <div className="h-1.5 w-full rounded-full bg-foreground/60" />
                <div className="h-1.5 w-4/5 rounded-full bg-foreground/30" />
                <div className="h-1 w-1/2 rounded-full bg-muted-foreground/30" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function BazarDorMock() {
  const bars = [40, 65, 52, 78, 60, 85]

  return (
    <div className="w-full max-w-[300px] rounded-2xl border border-border bg-card p-3.5 shadow-[0_18px_40px_-24px_rgba(20,18,43,0.35)] transition-transform duration-500 motion-safe:group-hover:-translate-y-1">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-highlight text-foreground">
            <LineChart className="size-3.5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-heading text-xs font-bold text-foreground">
              Bazar-dor
            </p>
            <p className="text-[9px] font-medium text-muted-foreground">
              Market prices
            </p>
          </div>
        </div>
        <div className="h-5 w-14 rounded-full bg-primary/10" />
      </div>

      <div className="mt-3 grid grid-cols-[1.2fr_0.8fr] gap-2.5">
        <div className="rounded-xl border border-border bg-background p-2.5">
          <div className="flex items-center justify-between">
            <div className="h-1.5 w-12 rounded-full bg-foreground/60" />
            <div className="h-1.5 w-6 rounded-full bg-primary/50" />
          </div>
          <div className="mt-2.5 flex h-16 items-end gap-1.5">
            {bars.map((height, index) => (
              <div
                key={index}
                className={cn(
                  "flex-1 rounded-t-md",
                  index === 5 ? "bg-primary" : "bg-primary/20"
                )}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between">
            <div className="h-1 w-6 rounded-full bg-muted-foreground/30" />
            <div className="h-1 w-6 rounded-full bg-muted-foreground/30" />
            <div className="h-1 w-6 rounded-full bg-muted-foreground/30" />
          </div>
        </div>

        <div className="space-y-2">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="rounded-lg border border-border bg-background px-2 py-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="h-1.5 w-8 rounded-full bg-foreground/55" />
                <div
                  className={cn(
                    "h-2.5 w-7 rounded-full",
                    item === 0
                      ? "bg-accent/35"
                      : item === 1
                        ? "bg-primary/25"
                        : "bg-highlight/80"
                  )}
                />
              </div>
              <div className="mt-1.5 h-1 w-10 rounded-full bg-muted-foreground/25" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AboutPageContent() {
  return (
    <>
      {/* Hero */}
      <section
        aria-labelledby="about-hero-heading"
        className="section-y relative isolate overflow-hidden"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-24 size-80 rounded-full bg-primary/15 blur-3xl sm:size-96" />
          <div className="absolute top-1/3 -right-24 size-80 rounded-full bg-accent/15 blur-3xl sm:size-96" />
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
          <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 xl:gap-16">
            <div className="min-w-0">
              
             
             

              <Reveal delay={0.06}>
                <h1
                  id="about-hero-heading"
                  className="mt-5 text-4xl leading-[1.06] sm:text-5xl xl:text-6xl"
                >
                  Building <span className="text-primary">Digital Experiences</span>,
                  One Project at a Time.
                </h1>
              </Reveal>

              <Reveal delay={0.12}>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  I&apos;m Hasibul Hasan Siam, a student and aspiring full-stack
                  developer passionate about creating meaningful digital
                  experiences through technology.
                </p>
              </Reveal>

              <Reveal delay={0.18}>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button
                    size="lg"
                    className="h-12 w-full sm:w-auto"
                    render={<Link href="/explore" />}
                    nativeButton={false}
                  >
                    Explore PixelMart
                    <ArrowRight data-icon="inline-end" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 w-full sm:w-auto"
                    render={
                      <a
                        href={GITHUB_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                    nativeButton={false}
                  >
                    <GitHubIcon className="size-4" />
                    View GitHub
                  </Button>
                </div>
              </Reveal>

              <Reveal delay={0.24}>
                <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <GraduationCap
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    Agriculture Student
                  </li>
                  <li className="flex items-center gap-2">
                    <Code2
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    Aspiring Full-Stack Developer
                  </li>
                  <li className="flex items-center gap-2">
                    <Lightbulb
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    Learning by Building
                  </li>
                </ul>
              </Reveal>
            </div>

            {/* Creator profile card */}
            <Reveal delay={0.12} className="min-w-0">
              <div className="relative mx-auto max-w-md lg:ml-auto">
                <div
                  aria-hidden="true"
                  className="absolute -inset-4 rounded-[2.25rem] bg-linear-to-br from-primary/20 via-transparent to-accent/15 blur-2xl"
                />

                <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-surface-dark p-6 text-white shadow-2xl dark:bg-linear-to-br dark:from-surface-dark-raised dark:to-surface-dark-deep sm:p-7">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                  >
                    <div className="absolute -top-16 -right-12 size-44 rounded-full bg-primary/35 blur-3xl" />
                    <div className="absolute -bottom-16 -left-12 size-44 rounded-full bg-accent/20 blur-3xl" />
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          "radial-gradient(circle, rgba(250, 248, 245, 0.7) 1px, transparent 1px)",
                        backgroundSize: "18px 18px",
                        maskImage:
                          "radial-gradient(ellipse at 70% 20%, black, transparent 72%)",
                        WebkitMaskImage:
                          "radial-gradient(ellipse at 70% 20%, black, transparent 72%)",
                      }}
                    />
                  </div>

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium text-white/85">
                        <span className="size-1.5 rounded-full bg-highlight" />
                        Creator Profile
                      </span>
                      <span className="text-xs font-medium text-white/50">
                        PixelMart
                      </span>
                    </div>

                    <div className="mt-8 flex flex-col items-center text-center">
                      <div className="relative">
                        <div className="relative size-28 overflow-hidden rounded-full border border-white/20 bg-surface-dark-raised shadow-inner">
                          <Image
                            src="/hasibsiam.jpg"
                            alt="Hasibul Hasan Siam, creator of PixelMart"
                            width={224}
                            height={224}
                            sizes="112px"
                            className="size-full object-cover"
                          />
                        </div>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full ring-4 ring-white/5"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute -top-1.5 -right-1.5 size-3 rounded-full bg-highlight"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-1 -left-1.5 size-2 rounded-full bg-accent"
                        />
                      </div>

                      <p className="mt-5 font-heading text-2xl font-bold tracking-tight text-white">
                        Hasibul Hasan Siam
                      </p>
                      <p className="mt-1.5 text-sm text-white/70">
                        Student &amp; Aspiring Full-Stack Web Developer
                      </p>
                      <p className="mt-1 text-xs text-white/50">
                        Academic background: Agriculture
                      </p>
                    </div>

                    <div className="mt-7 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                        <p className="text-[11px] font-semibold tracking-wide text-white/50 uppercase">
                          Focus
                        </p>
                        <p className="mt-1 text-sm font-medium text-white">
                          Full-Stack Web
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                        <p className="text-[11px] font-semibold tracking-wide text-white/50 uppercase">
                          Currently
                        </p>
                        <p className="mt-1 text-sm font-medium text-white">
                          Learning &amp; building
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap justify-center gap-2 border-t border-white/10 pt-5">
                      {["Next.js", "TypeScript", "MongoDB", "Better Auth"].map(
                        (skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/75"
                          >
                            {skill}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* About PixelMart */}
      <section
        aria-labelledby="about-pixelmart-heading"
        className="section-y relative overflow-hidden border-y border-border/70 bg-card/40"
      >
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-14">
            <Reveal>
              <SectionEyebrow>The Marketplace</SectionEyebrow>
              <h2 id="about-pixelmart-heading" className="mt-5">
                A simpler home for{" "}
                <span className="text-primary">digital products</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                PixelMart is a digital product marketplace designed to connect
                digital creators and buyers through a simple, convenient
                platform.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                From website templates and UI kits to source code, graphics,
                illustrations, e-books and software, PixelMart gives creators a
                place to share their work and gives buyers an easy way to find
                and download what they need.
              </p>
              <div className="mt-6">
                <Button
                  variant="outline"
                  render={<Link href="/explore" />}
                  nativeButton={false}
                >
                  Browse Products
                  <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <ul className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
                {pixelMartHighlights.map((item) => {
                  const Icon = item.icon

                  return (
                    <li
                      key={item.title}
                      className="group flex gap-4 border-b border-border/70 p-5 transition-colors duration-200 last:border-b-0 hover:bg-primary/[0.04] sm:p-6"
                    >
                      <div
                        className={cn(
                          "flex size-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 motion-safe:group-hover:scale-105",
                          item.tone
                        )}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-lg leading-snug">{item.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* My Journey */}
      <section
        aria-labelledby="journey-heading"
        className="section-y relative overflow-hidden"
      >
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-16">
            <Reveal className="order-2 lg:order-1">
              <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                >
                  <div className="absolute -top-16 -right-16 size-48 rounded-full bg-primary/10 blur-3xl" />
                  <div className="absolute -bottom-20 -left-16 size-48 rounded-full bg-highlight/25 blur-3xl" />
                </div>

                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-2xl bg-highlight/60 text-foreground">
                      <Sprout className="size-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                        Academic background
                      </p>
                      <p className="font-heading text-base font-semibold text-foreground">
                        Agriculture
                      </p>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="hidden h-px flex-1 border-t border-dashed border-border sm:block"
                  />

                  <div className="flex items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Code2 className="size-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                        Growing interest
                      </p>
                      <p className="font-heading text-base font-semibold text-foreground">
                        Web Development
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-8 overflow-hidden rounded-2xl bg-surface-dark p-5 text-white sm:p-6">
                  <div
                    aria-hidden="true"
                    className="absolute -top-10 -right-10 size-32 rounded-full bg-primary/30 blur-2xl"
                  />
                  <Quote
                    className="relative size-5 text-highlight"
                    aria-hidden="true"
                  />
                  <p className="relative mt-3 font-heading text-2xl leading-snug font-bold tracking-tight text-white">
                    Curiosity led me here. Building keeps me learning.
                  </p>
                  <p className="relative mt-3 text-sm leading-relaxed text-white/65">
                    A student&apos;s path into technology, taken one project at
                    a time.
                  </p>
                </div>

                <div className="relative z-10 mt-5 flex flex-wrap gap-2">
                  {["Learning", "Experimenting", "Building"].map((word) => (
                    <span
                      key={word}
                      className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="order-1 lg:order-2">
              <SectionEyebrow>My Journey</SectionEyebrow>
              <h2 id="journey-heading" className="mt-5">
                From curiosity to code
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                I&apos;m currently an Agriculture student, but my curiosity for
                technology has grown into a real interest in software
                development.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                I&apos;m drawn to how websites and applications work — and even
                more to how they can solve practical, everyday problems. That
                interest has led me to learning programming, exploring modern
                web technologies, and building applications step by step.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                I don&apos;t have it all figured out yet. I&apos;m still
                learning, still experimenting, and always looking for the next
                thing to build. That process is what keeps me motivated.
              </p>

              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {interests.map((interest) => {
                  const Icon = interest.icon

                  return (
                    <li
                      key={interest.label}
                      className="flex items-start gap-3 rounded-2xl border border-border bg-card/70 px-4 py-3 text-sm font-medium text-foreground"
                    >
                      <Icon
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>{interest.label}</span>
                    </li>
                  )
                })}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section
        aria-labelledby="tech-stack-heading"
        className="section-y relative overflow-hidden border-y border-border/70 bg-card/40"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(20, 18, 43, 0.12) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
              maskImage:
                "radial-gradient(ellipse at 50% 30%, black, transparent 70%)",
              WebkitMaskImage:
                "radial-gradient(ellipse at 50% 30%, black, transparent 70%)",
            }}
          />
        </div>

        <div className="container relative z-10">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <SectionEyebrow>My Toolkit</SectionEyebrow>
              <h2 id="tech-stack-heading" className="mt-5">
                Technology Stack
              </h2>
              <p className="mt-4 text-base text-muted-foreground sm:text-lg">
                The tools and technologies I&apos;m using to learn and build
                modern web applications.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
            {techCategories.map((category, index) => {
              const Icon = category.icon

              return (
                <Reveal
                  key={category.title}
                  delay={Math.min(index, 3) * 0.06}
                  className={category.span}
                >
                  <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:border-primary/35 hover:shadow-[0_20px_45px_-28px_rgba(20,18,43,0.35)] sm:p-7">
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute -right-4 -bottom-4 size-28 transition-transform duration-500 motion-safe:group-hover:scale-110",
                        category.watermark
                      )}
                    />

                    <div className="relative z-10 flex items-center gap-3">
                      <div
                        className={cn(
                          "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                          category.tone
                        )}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-lg leading-snug">
                          {category.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {category.description}
                        </p>
                      </div>
                    </div>

                    <ul className="relative z-10 mt-6 flex flex-wrap gap-2.5">
                      {category.skills.map((skill) => (
                        <li key={skill.name}>
                          <span className="inline-flex items-center gap-2 rounded-xl border border-border bg-background/80 px-2.5 py-1.5 text-sm font-medium text-foreground transition-colors duration-200 group-hover:border-primary/20">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "flex size-5 shrink-0 items-center justify-center rounded-md font-heading text-[9px] font-bold tracking-tight",
                                category.chipTone
                              )}
                            >
                              {skill.abbr}
                            </span>
                            {skill.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section
        aria-labelledby="projects-heading"
        className="section-y relative overflow-hidden"
      >
        <div className="container">
          <Reveal>
            <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <SectionEyebrow>Selected Projects</SectionEyebrow>
                <h2 id="projects-heading" className="mt-5">
                  Things I&apos;ve Built
                </h2>
                <p className="mt-4 text-base text-muted-foreground sm:text-lg">
                  A snapshot of projects I&apos;ve worked on while learning and
                  exploring web development.
                </p>
              </div>

              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-primary/35 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:hover:-translate-y-0.5"
              >
                <GitHubIcon className="size-4" />
                More on GitHub
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {projects.map((project, index) => {
              const Mock = project.mock

              return (
                <Reveal
                  key={project.name}
                  delay={(index % 2) * 0.08}
                  className="h-full"
                >
                  <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_24px_50px_-30px_rgba(20,18,43,0.4)] motion-safe:hover:-translate-y-1">
                    <div
                      className={cn(
                        "relative flex h-54 items-center justify-center overflow-hidden border-b border-border p-5 sm:h-58",
                        project.stage
                      )}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-40"
                        style={{
                          backgroundImage:
                            "radial-gradient(circle, rgba(20, 18, 43, 0.14) 1px, transparent 1px)",
                          backgroundSize: "18px 18px",
                          maskImage:
                            "radial-gradient(ellipse at center, black, transparent 78%)",
                          WebkitMaskImage:
                            "radial-gradient(ellipse at center, black, transparent 78%)",
                        }}
                      />

                      <span className="absolute top-4 left-4 z-10 font-heading text-xs font-bold tracking-[0.18em] text-foreground/25">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="absolute top-4 right-4 z-10 rounded-full border border-border bg-card/90 px-3 py-1 text-[11px] font-semibold text-muted-foreground backdrop-blur-sm">
                        {project.category}
                      </span>

                      <div className="relative z-10 w-full">
                        <Mock />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="text-xl leading-snug">
                        {project.name}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                        {project.description}
                      </p>

                      <ul
                        aria-label={`${project.name} technologies`}
                        className="mt-5 flex flex-wrap gap-2"
                      >
                        {project.tags.map((tag) => (
                          <li
                            key={tag}
                            className="rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* Personal Philosophy */}
      <section
        aria-labelledby="philosophy-heading"
        className="section-y relative overflow-hidden"
      >
        <div className="container">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-surface-dark px-6 py-12 text-white shadow-xl dark:bg-linear-to-br dark:from-surface-dark-raised dark:to-surface-dark-deep dark:ring-1 dark:ring-white/10 sm:px-10 sm:py-16 lg:px-16 lg:py-20">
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
                <SectionEyebrow tone="dark">
                  Personal Philosophy
                </SectionEyebrow>

                <h2
                  id="philosophy-heading"
                  className="mt-6 text-4xl text-white sm:text-5xl lg:text-6xl"
                >
                  Learning by Building.
                </h2>

                <blockquote className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
                  &ldquo;I believe the best way to learn technology is by
                  building real projects, experimenting with new ideas, and
                  continuously improving.&rdquo;
                </blockquote>

                <ul className="mt-8 flex flex-wrap justify-center gap-2.5">
                  {[
                    "Build real projects",
                    "Experiment with ideas",
                    "Keep improving",
                  ].map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-white/80"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Connect */}
      <section
        id="connect"
        aria-labelledby="connect-heading"
        className="section-y relative overflow-hidden pt-0"
      >
        <div className="container">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card p-6 shadow-sm sm:p-10 lg:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                <div className="absolute -top-24 -right-16 size-64 rounded-full bg-primary/10 blur-3xl" />
                <div className="absolute -bottom-24 -left-16 size-64 rounded-full bg-highlight/20 blur-3xl" />
              </div>

              <div className="relative z-10 grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14">
                <div>
                  <SectionEyebrow>Let&apos;s Connect</SectionEyebrow>
                  <h2 id="connect-heading" className="mt-5">
                    Have an Idea?{" "}
                    <span className="text-primary">Let&apos;s Build Something.</span>
                  </h2>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                    Whether it&apos;s a new web application, a project idea, or
                    a conversation about building for the web, I&apos;m always
                    happy to connect and keep learning.
                  </p>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <Button
                      size="lg"
                      className="h-12 w-full sm:w-auto"
                      render={
                        <a
                          href={GITHUB_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                      nativeButton={false}
                    >
                      <GitHubIcon className="size-4" />
                      Visit My GitHub
                      <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      className="h-12 w-full sm:w-auto"
                      render={<Link href="/explore" />}
                      nativeButton={false}
                    >
                      Explore PixelMart
                      <ArrowRight data-icon="inline-end" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 rounded-2xl border border-border bg-background/80 p-4 transition-all duration-200 outline-none hover:border-primary/35 hover:shadow-md hover:shadow-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <GitHubIcon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                        GitHub
                      </span>
                      <span className="mt-0.5 block truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                        @hasibsiam119
                      </span>
                    </span>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="group flex items-center gap-4 rounded-2xl border border-border bg-background/80 p-4 transition-all duration-200 outline-none hover:border-primary/35 hover:shadow-md hover:shadow-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent-foreground">
                      <Mail className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                        PixelMart Support
                      </span>
                      <span className="mt-0.5 block truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                        {siteConfig.contact.email}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
