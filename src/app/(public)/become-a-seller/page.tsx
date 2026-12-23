import type { Metadata } from "next"

import { PlaceholderPage } from "@/components/shared/PlaceholderPage"

export const metadata: Metadata = {
  title: "Become a Seller",
}

export default function BecomeASellerPage() {
  return <PlaceholderPage title="Become a Seller" />
}

// delete (public)/become a seller page 
// wheather a buyer click on navbar become a seller link he should redirect tto the dashboard/buyer/become a seller page and change this link all over the page and in navbar , show this nav item only when the user is logged in as buyer and add a dashboard link to navbar , show only when a user logged in
