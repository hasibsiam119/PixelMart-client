import { Hero } from "@/components/home/Hero"
import { HowItWorks } from "@/components/home/HowItWorks"
import { Newsletter } from "@/components/home/Newsletter"
import { WhyChoose } from "@/components/home/WhyChoose"

export default function HomePage() {
  return (
    <>
      <Hero />
      <WhyChoose />
      <HowItWorks />
      <Newsletter />
    </>
  )
}
