"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "./cookies"

export type ProductReview = {
  id: string
  product_id: string
  order_id?: string
  customer_id: string
  customer_name: string
  rating: number
  comment: string
  created_at: string
}

export async function getProductReviews(productId: string) {
  try {
    const res = await sdk.client.fetch<{
      reviews: ProductReview[]
      average_rating: number
      total_reviews: number
    }>(`/store/products/${productId}/reviews`, {
      method: "GET",
      cache: "no-store",
    })
    return res || { reviews: [], average_rating: 0, total_reviews: 0 }
  } catch {
    return { reviews: [], average_rating: 0, total_reviews: 0 }
  }
}

export async function createProductReview(
  productId: string,
  data: { rating: number; comment?: string; order_id?: string }
): Promise<{ success: boolean; review?: ProductReview; error?: string }> {
  try {
    const headers = {
      "Content-Type": "application/json",
      ...(await getAuthHeaders()),
    }
    const res = await sdk.client.fetch<{ review: ProductReview }>(
      `/store/products/${productId}/reviews`,
      {
        method: "POST",
        body: data,
        headers,
      }
    )
    return { success: true, review: res.review }
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Gagal mengirim ulasan."
    return { success: false, error: errorMessage }
  }
}
