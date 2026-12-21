import type { Metadata } from "next"

import { PlaceholderPage } from "@/components/shared/PlaceholderPage"

export const metadata: Metadata = {
  title: "About",
}

export default function AboutPage() {
  return <PlaceholderPage title="About" />
}
