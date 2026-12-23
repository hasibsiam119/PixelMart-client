import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthLoading } from "@/components/auth/AuthCard"
import { ExploreProducts } from "@/components/products/ExploreProducts"

export const metadata: Metadata = {
  title: "Explore Products",
  description:
    "Browse approved digital products from verified PixelMart creators.",
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<AuthLoading message="Loading explore page..." />}>
      <ExploreProducts />
    </Suspense>
  )
}
