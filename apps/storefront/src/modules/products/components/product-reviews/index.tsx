"use client"

import React, { useState, useTransition } from "react"
import { ProductReview, createProductReview } from "@lib/data/reviews"
import { RatingStars } from "./rating-stars"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ProductReviewsProps = {
  productId: string
  initialReviews: ProductReview[]
  initialAverageRating: number
  initialTotalReviews: number
  customer: HttpTypes.StoreCustomer | null
  countryCode: string
  hasCompletedPurchase: boolean
}

export const ProductReviews: React.FC<ProductReviewsProps> = ({
  productId,
  initialReviews,
  initialAverageRating,
  initialTotalReviews,
  customer,
  countryCode,
  hasCompletedPurchase,
}) => {
  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews)
  const [averageRating, setAverageRating] = useState<number>(initialAverageRating)
  const [totalReviews, setTotalReviews] = useState<number>(initialTotalReviews)

  const [rating, setRating] = useState<number>(5)
  const [comment, setComment] = useState<string>("")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<boolean>(false)
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    startTransition(async () => {
      try {
        const res = await createProductReview(productId, { rating, comment })
        if (res && res.review) {
          const updatedReviews = [res.review, ...reviews]
          const newTotal = totalReviews + 1
          const newSum = updatedReviews.reduce((acc, r) => acc + r.rating, 0)
          const newAvg = Number((newSum / newTotal).toFixed(1))

          setReviews(updatedReviews)
          setTotalReviews(newTotal)
          setAverageRating(newAvg)
          setComment("")
          setRating(5)
          setSuccess(true)
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Gagal mengirim ulasan.")
      }
    })
  }

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-8 small:p-12 my-12 shadow-sm" data-testid="product-reviews-section">
      <div className="flex flex-col gap-y-8">
        <div className="flex flex-col small:flex-row small:items-center justify-between gap-6 border-b border-stone-100 pb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-800">
              Ulasan & Penilaian
            </span>
            <h2 className="mt-2 text-2xl font-bold text-stone-900 small:text-3xl">
              Ulasan Pelanggan ({totalReviews})
            </h2>
          </div>
          <div className="flex items-center gap-4 bg-stone-50 p-4 rounded-xl border border-stone-100">
            <RatingStars rating={averageRating} totalReviews={totalReviews} size="lg" />
          </div>
        </div>

        {/* Reviews List */}
        <div className="grid gap-6">
          {reviews.length === 0 ? (
            <p className="text-sm text-stone-500 text-center py-6">
              Belum ada ulasan untuk produk ini. Jadilah yang pertama memberikan ulasan!
            </p>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col gap-3 rounded-2xl border border-stone-200 p-6 bg-stone-50/50 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-stone-900 text-base">
                    {rev.customer_name || "Pelanggan"}
                  </span>
                  <span className="text-xs text-stone-500">
                    {new Date(rev.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <RatingStars rating={rev.rating} size="sm" />
                {rev.comment && (
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {rev.comment}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Write Review Form */}
        <div className="mt-8 rounded-2xl border border-stone-200 bg-stone-50/60 p-6 small:p-8">
          <h3 className="text-lg font-bold text-stone-900 mb-4">
            Tulis Ulasan Kamu
          </h3>
          {customer && hasCompletedPurchase ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {error && (
                <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-600 border border-rose-200">
                  {error}
                </div>
              )}
              {success && (
                <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-600 border border-emerald-200">
                  Ulasan berhasil dikirim! Terima kasih atas masukan kamu.
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-widest text-stone-700">
                  Rating Bintang
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`p-1 focus:outline-none transition-transform hover:scale-110 ${
                        star <= rating ? "text-amber-500" : "text-stone-300"
                      }`}
                    >
                      <svg
                        className="w-8 h-8 fill-current"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                    </button>
                  ))}
                  <span className="ml-2 font-bold text-stone-900">{rating} dari 5</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-widest text-stone-700">
                  Komentar Ulasan
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  placeholder="Ceritakan pengalaman kamu menikmati produk kopi ini..."
                  className="w-full rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-900 focus:border-amber-900 focus:outline-none shadow-sm"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="mt-2 inline-flex items-center justify-center rounded-xl bg-amber-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-950 disabled:opacity-50"
              >
                {isPending ? "Mengirim..." : "Kirim Ulasan"}
              </button>
            </form>
          ) : (
            <div className="py-6 text-center">
              <p className="text-sm text-stone-500">
                Ulasan hanya dapat ditulis oleh pelanggan yang telah menyelesaikan pembelian produk ini.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
