import type { Metadata } from "next"

import { SellerProfile } from "@/components/seller/SellerProfile"

export const metadata: Metadata = {
  title: "Seller Profile",
  description: "Learn more about this verified PixelMart creator.",
}

export default async function SellerPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <SellerProfile sellerId={id} />
}
