import type { Metadata } from "next"

import { ContactPageContent } from "@/components/contact/ContactPageContent"

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with PixelMart for general inquiries, buyer and seller support, or technical help. Find our support email, phone number and answers to common questions.",
}

export default function ContactPage() {
  return <ContactPageContent />
}
