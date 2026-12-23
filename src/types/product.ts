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

export type PageResult<T> = {
  data: T[]
  total: number
  page: number
  totalPages: number
  limit: number
}
