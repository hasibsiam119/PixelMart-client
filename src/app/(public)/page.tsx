import { CustomerReviews } from "@/components/home/CustomerReviews"
import { FeaturedCreators } from "@/components/home/FeaturedCreators"
import { FeaturedProducts } from "@/components/home/FeaturedProducts"
import { Hero } from "@/components/home/Hero"
import { HowItWorks } from "@/components/home/HowItWorks"
import { Newsletter } from "@/components/home/Newsletter"
import { TrendingProducts } from "@/components/home/TrendingProducts"
import { WhyChoose } from "@/components/home/WhyChoose"

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProducts />
      <TrendingProducts />
      <FeaturedCreators />
      
      <WhyChoose />
      <CustomerReviews />
      <HowItWorks />
      <Newsletter />
    </>
  )
}
