import { HomeProductSection } from "@/components/home/HomeProductSection"

export function FeaturedProducts() {
  return (
    <HomeProductSection
      id="featured-products"
      title="Featured Products"
      description="Discover the newest approved digital products from PixelMart creators."
      endpoint="/homepage/featured-products"
      viewAllHref="/explore"
      viewAllLabel="View All Products"
      variant="featured"
      maxItems={6}
    />
  )
}
