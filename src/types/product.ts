export type ProductStatus = "pending" | "approved" | "rejected" | "archived"

export type Category = {
  id: string
  name: string
  slug?: string
  description?: string
  isActive?: boolean
  productCount?: number
  createdAt?: string
}

export type Product = {
  id: string
  name: string
  category: string
  categoryName: string
  shortDescription: string
  fullDescription: string
  thumbnail: string
  previewImages: string[]
  fileType: string
  fileSize: number
  hasFile: boolean
  price: number
  discountPrice: number | null
  tags: string[]
  sellerId: string
  sellerName: string
  status: ProductStatus
  rejectionReason: string | null
  totalSales: number
  ratingAverage: number
  ratingCount: number
  createdAt: string
  updatedAt: string
}

/** Public product card returned by GET /products. */
export type ProductListItem = {
  id: string
  name: string
  slug: string
  thumbnail: string
  category: string | null
  categoryName: string
  categorySlug: string | null
  price: number
  discountPrice: number | null
  sellerId: string
  sellerName: string
  ratingAverage: number
  ratingCount: number
  totalSales: number
}

export type ProductReview = {
  id: string
  productId: string
  rating: number
  comment: string
  verifiedPurchase: boolean
  reviewer: {
    id: string
    name: string
    image: string | null
  }
  createdAt: string
  updatedAt: string
}

export type ProductSeller = {
  id: string
  name: string
  profileUrl?: string
  image?: string
}

/** Full public product returned by GET /products/:idOrSlug. */
export type ProductDetailData = ProductListItem & {
  shortDescription: string
  fullDescription: string
  previewImages: string[]
  seller: ProductSeller
  ratingAverage: number
  ratingCount: number
  reviews?: ProductReview[]
  fileType: string
  fileSize: number
  tags: string[]
  hasFile: boolean
  createdAt: string
  updatedAt: string
}

export type PageResult<T> = {
  data: T[]
  total: number
  page: number
  totalPages: number
  limit: number
}
