export type BuyerOrderItem = {
  productId: string
  name: string
  thumbnail: string
  fileType: string
  sellerId: string
  sellerName: string
  originalPrice: number
  price: number
}

export type BuyerOrder = {
  id: string
  buyerId: string
  buyerName: string
  buyerEmail: string
  items: BuyerOrderItem[]
  subtotal: number
  discount: number
  total: number
  currency: string
  paymentStatus: string
  orderStatus: string
  createdAt: string
  updatedAt: string
  paidAt: string | null
}

export type OrderPayment = {
  transactionId?: string | null
  gateway?: string
  amount?: number
  currency?: string
  status?: string
  validatedAt?: string | null
}

export type BuyerOrderDetail = BuyerOrder & {
  payment: OrderPayment | null
}
