import type { Metadata } from "next"

import { ProductDetail } from "@/components/products/ProductDetail"

export const metadata: Metadata = {
  title: "Product Details",
  description:
    "View product details, previews and verified buyer reviews on PixelMart.",
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <ProductDetail productId={id} />
}
