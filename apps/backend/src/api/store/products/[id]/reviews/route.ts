import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"

type ReviewItem = {
  id: string
  product_id: string
  order_id?: string | null
  customer_id: string
  customer_name: string
  rating: number
  comment: string
  created_at: string
}

const getReviewsFilePath = () => {
  return path.join(process.cwd(), "data", "reviews.json")
}

const readJsonReviews = (): ReviewItem[] => {
  try {
    const filePath = getReviewsFilePath()
    if (!fs.existsSync(filePath)) {
      return []
    }
    const content = fs.readFileSync(filePath, "utf-8")
    const data = JSON.parse(content)
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

const writeJsonReview = (newReview: ReviewItem) => {
  try {
    const filePath = getReviewsFilePath()
    const dir = path.dirname(filePath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    const reviews = readJsonReviews()
    reviews.unshift(newReview)
    fs.writeFileSync(filePath, JSON.stringify(reviews, null, 2), "utf-8")
  } catch (err) {
    console.error("Failed to write json review:", err)
  }
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const productId = req.params.id
    const allReviews = readJsonReviews()
    const reviews = productId ? allReviews.filter((r) => r.product_id === productId) : allReviews

    const total_reviews = reviews.length
    const sum_rating = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0)
    const average_rating = total_reviews > 0 ? Number((sum_rating / total_reviews).toFixed(1)) : 0

    return res.json({
      success: true,
      reviews,
      average_rating,
      total_reviews,
    })
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message || "Internal Server Error",
    })
  }
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const productId = req.params.id
    if (!productId) {
      return res.status(400).json({ success: false, message: "Product ID is required" })
    }

    const body = req.body as {
      rating?: number | string
      comment?: string
      customer_name?: string
      customer_id?: string
      order_id?: string
    }

    const ratingNum = Number(body.rating)
    const rating = isNaN(ratingNum) ? 5 : Math.max(1, Math.min(5, ratingNum))
    const comment = body.comment || ""
    const order_id = body.order_id || null
    const customer_id = body.customer_id || "guest"
    const customer_name = body.customer_name || "Pelanggan"

    const reviewId = "rev_" + Date.now() + "_" + Math.random().toString(36).substring(2, 7)
    const newReview: ReviewItem = {
      id: reviewId,
      product_id: String(productId),
      order_id,
      customer_id,
      customer_name,
      rating,
      comment,
      created_at: new Date().toISOString(),
    }

    writeJsonReview(newReview)

    return res.status(201).json({
      success: true,
      review: newReview,
    })
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message || "Internal Server Error",
    })
  }
}
