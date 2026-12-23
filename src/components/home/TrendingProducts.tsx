import { HomeProductSection } from "@/components/home/HomeProductSection"

export function TrendingProducts() {
  return (
    <HomeProductSection
      id="trending-products"
      title="Trending Products"
      description="The most purchased approved products on PixelMart, ranked by verified sales."
      endpoint="/homepage/trending-products"
      viewAllHref="/explore?sort=popular"
      viewAllLabel="View All Trending"
      variant="trending"
    />
  )
}
