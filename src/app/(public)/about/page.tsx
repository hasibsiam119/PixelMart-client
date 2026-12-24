import type { Metadata } from "next"

import { AboutPageContent } from "@/components/about/AboutPageContent"

export const metadata: Metadata = {
  title: "About",
  description:
    "Meet PixelMart, a marketplace connecting digital creators and buyers, and its creator Hasibul Hasan Siam — a student and aspiring full-stack web developer.",
}

export default function AboutPage() {
  return <AboutPageContent />
}
