import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { PageHeader } from "@/components/dashboard/PageHeader"
import { ProductForm } from "@/components/seller/ProductForm"
import { Button } from "@/components/ui/button"

export default function SellerAddProductPage() {
  return (
    <>
      <PageHeader
        title="Add Product"
        description="Create a new listing with pricing, files and details."
        action={
          <Button
            variant="outline"
            render={<Link href="/dashboard/seller/products" />}
            nativeButton={false}
          >
            <ArrowLeft aria-hidden="true" />
            Back to My Products
          </Button>
        }
      />

      <ProductForm mode="add" />
    </>
  )
}
