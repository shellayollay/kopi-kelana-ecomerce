"use client"

import { Dialog, Transition } from "@headlessui/react"
import { HttpTypes } from "@medusajs/types"
import { XMark } from "@medusajs/icons"
import { useState, Fragment, useTransition } from "react"
import { createProductReview } from "@lib/data/reviews"
import Thumbnail from "@modules/products/components/thumbnail"

type ProductReviewModalProps = {
  item: HttpTypes.StoreOrderLineItem & { order_id?: string }
  isOpen: boolean
  close: () => void
  onReviewSuccess?: (productId: string, reviewDetails: { rating: number; comment: string }) => void
}

const ProductReviewModal = ({ item, isOpen, close, onReviewSuccess }: ProductReviewModalProps) => {
  const [rating, setRating] = useState<number>(5)
  const [comment, setComment] = useState<string>("")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<boolean>(false)
  const [isPending, startTransition] = useTransition()

  const productId = item.product_id || (item.variant as Record<string, unknown>)?.product_id as string || (item.product as Record<string, unknown>)?.id as string

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!productId) {
      setError("ID Produk tidak ditemukan.")
      return
    }

    startTransition(async () => {
      try {
        const res = await createProductReview(productId, {
          rating,
          comment,
          order_id: item.order_id,
        })
        if (res && res.success && res.review) {
          setSuccess(true)
          onReviewSuccess?.(productId, { rating, comment })
          setComment("")
          setRating(5)
          setTimeout(() => {
            setSuccess(false)
            close()
          }, 1500)
        } else {
          setError(res?.error || "Gagal mengirim ulasan.")
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Gagal mengirim ulasan.")
      }
    })
  }

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={close}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <div className="flex items-center justify-between pb-4 border-b">
                  <Dialog.Title as="h3" className="text-lg font-bold text-kelana-olive">
                    Beri Ulasan Produk
                  </Dialog.Title>
                  <button onClick={close} className="text-ui-fg-subtle hover:text-ui-fg-base">
                    <XMark />
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-4 bg-kelana-ivory/50 p-4 rounded-xl">
                  <div className="w-16 shrink-0">
                    <Thumbnail thumbnail={item.thumbnail} size="square" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-kelana-ink text-base truncate">
                      {item.product_title || item.title}
                    </p>
                    {item.variant?.title && (
                      <p className="text-xs text-ui-fg-subtle">{item.variant.title}</p>
                    )}
                  </div>
                </div>

                {success ? (
                  <div className="py-8 text-center">
                    <p className="text-emerald-600 font-semibold text-lg">Ulasan berhasil dikirim!</p>
                    <p className="text-small text-ui-fg-subtle mt-1">Terima kasih atas masukan berharga Anda.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    {error && (
                      <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-600">
                        {error}
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-ui-fg-subtle">
                        Rating Bintang
                      </label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className={`p-1 focus:outline-none transition-transform hover:scale-110 ${
                              star <= rating ? "text-amber-400" : "text-ui-fg-muted"
                            }`}
                          >
                            <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                          </button>
                        ))}
                        <span className="ml-2 font-bold text-kelana-ink">{rating} dari 5</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-ui-fg-subtle">
                        Komentar Ulasan
                      </label>
                      <textarea
                        rows={4}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Ceritakan pengalaman kamu menikmati produk kopi ini..."
                        className="w-full rounded-xl border border-ui-border-base p-3 text-sm focus:border-kelana-olive focus:outline-none"
                        required
                      />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                      <button
                        type="button"
                        onClick={close}
                        className="rounded-full px-5 py-2.5 text-sm font-semibold border border-ui-border-base text-ui-fg-base hover:bg-gray-50"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="rounded-full bg-kelana-olive px-6 py-2.5 text-sm font-semibold text-white hover:bg-kelana-olive-dark disabled:opacity-50"
                      >
                        {isPending ? "Mengirim..." : "Kirim Ulasan"}
                      </button>
                    </div>
                  </form>
                )}
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

export default ProductReviewModal
