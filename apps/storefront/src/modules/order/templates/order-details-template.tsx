"use client"

import { XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import OrderSummary from "@modules/order/components/order-summary"
import ShippingDetails from "@modules/order/components/shipping-details"
import PaymentDetails from "@modules/order/components/payment-details"
import ReturnRequestModal from "@modules/order/components/return-request-modal"
import ProductReviewModal from "@modules/order/components/product-review-modal"
import { getOrderStatusIndonesian } from "@lib/util/order-status"
import { convertToLocale } from "@lib/util/money"
import React, { useState, useEffect } from "react"

type OrderDetailsTemplateProps = {
  order: HttpTypes.StoreOrder
}

const OrderDetailsTemplate: React.FC<OrderDetailsTemplateProps> = ({
  order,
}) => {
  const [returnModalOpen, setReturnModalOpen] = useState(false)
  const [reviewItem, setReviewItem] = useState<HttpTypes.StoreOrderLineItem | null>(null)
  const [returnRequests, setReturnRequests] = useState<Record<string, unknown>[]>([])
  const [_loadingRequests, setLoadingRequests] = useState(true)
  const [reviewedProductIds, setReviewedProductIds] = useState<Record<string, boolean | { rating: number; comment: string }>>({})

  const [courierName, setCourierName] = useState("")
  const [trackingNumber, setTrackingNumber] = useState("")
  const [submittingTracking, setSubmittingTracking] = useState(false)
  const [trackingSuccess, setTrackingSuccess] = useState(false)
  const [trackingError, setTrackingError] = useState<string | null>(null)

  useEffect(() => {
    const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
    const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""
    fetch(`${backendUrl}/store/orders/${order.id}/return-request`, {
      headers: {
        "x-publishable-api-key": publishableKey,
      }
    })
      .then((res) => res.json())
      .then((data: { return_requests?: Record<string, unknown>[] }) => {
        if (data && data.return_requests) {
          setReturnRequests(data.return_requests)
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoadingRequests(false))

    // Fetch customer and check reviews for each item
    fetch(`${backendUrl}/store/customers/me`, {
      headers: {
        "x-publishable-api-key": publishableKey,
      }
    })
      .then((res) => res.json())
      .then((data: { customer?: { id: string; email?: string } }) => {
        if (data && data.customer) {
          const custId = data.customer.id
          const custEmail = data.customer.email
          const items = order.items || []
          items.forEach(async (item: HttpTypes.StoreOrderLineItem) => {
            const variant = item.variant as Record<string, unknown> | undefined
            const product = item.product as Record<string, unknown> | undefined
            const pId = item.product_id || (variant?.product_id as string) || (product?.id as string)
            if (!pId) return
            try {
              const rRes = await fetch(`${backendUrl}/store/products/${pId}/reviews`, {
                headers: { "x-publishable-api-key": publishableKey }
              })
              const rData = await rRes.json()
              const matchedReview = (rData.reviews || []).find(
                (r: { customer_id?: string; customer_email?: string }) => r.customer_id === custId || r.customer_email === custEmail
              )
              if (matchedReview) {
                setReviewedProductIds((prev) => ({
                  ...prev,
                  [pId]: { rating: matchedReview.rating, comment: matchedReview.comment }
                }))
              }
            } catch (e) {
              console.error(e)
            }
          })
        }
      })
      .catch((err) => console.error(err))
  }, [order.id, order.items])

  const statusIndonesian = getOrderStatusIndonesian(order)

  const getInvoiceUrl = (ord: HttpTypes.StoreOrder): string | undefined => {
    const metadata = ord.metadata as Record<string, unknown> | undefined
    if (
      metadata?.xendit_invoice_url &&
      typeof metadata.xendit_invoice_url === "string" &&
      metadata.xendit_invoice_url.startsWith("http")
    ) {
      return metadata.xendit_invoice_url
    }
    const paymentCollections = (ord.payment_collections as Record<string, unknown>[] | undefined) || []
    for (const pc of paymentCollections) {
      const sessions = [...((pc.payment_sessions as Record<string, unknown>[]) || []), ...((pc.payments as Record<string, unknown>[]) || [])]
      for (const item of sessions) {
        if ((item.provider_id as string)?.startsWith("pp_xendit")) {
          const data = item.data as Record<string, unknown> | undefined
          const url = (data?.invoice_url as string) || (item.invoice_url as string)
          if (url && typeof url === "string" && url.startsWith("http")) {
            return url
          }
        }
      }
      for (const item of sessions) {
        const data = item.data as Record<string, unknown> | undefined
        const url = (data?.invoice_url as string) || (item.invoice_url as string)
        if (url && typeof url === "string" && url.startsWith("http")) {
          return url
        }
      }
    }
    return undefined
  }

  const invoiceUrl = getInvoiceUrl(order)

  // Exact 3-stage status logic rules:
  const isCanceled = order.status === "canceled" || (order.status as string)?.toLowerCase() === "canceled"

  const fulfillments = (order.fulfillments as Record<string, unknown>[] | undefined) || []
  const isDeliveredOrCompleted =
    order.status === "completed" ||
    order.status === "SELESAI" ||
    (order.status as string)?.toLowerCase() === "completed" ||
    order.fulfillment_status === "delivered" ||
    (order.fulfillment_status as string)?.toLowerCase() === "delivered" ||
    fulfillments.some((f: Record<string, unknown>) => f.delivered_at !== null && f.delivered_at !== undefined)

  const paymentCollections = (order.payment_collections as Record<string, unknown>[] | undefined) || []
  const hasCapturedOrAuthorizedSession = paymentCollections.some((pc: Record<string, unknown>) => {
    const sessions = [...((pc.payment_sessions as Record<string, unknown>[]) || []), ...((pc.payments as Record<string, unknown>[]) || [])]
    return sessions.some((s: Record<string, unknown>) => {
      const data = s.data as Record<string, unknown> | undefined
      const st = ((s.status as string) || (data?.status as string) || "").toLowerCase()
      return st === "captured" || st === "authorized" || st === "paid" || st === "settled"
    })
  })

  const firstPayment = paymentCollections[0]?.payments
    ? (paymentCollections[0].payments as Record<string, unknown>[])[0]
    : undefined
  const firstPaymentData = firstPayment?.data as Record<string, unknown> | undefined
  const paymentStatus = (order.payment_status as string) || (firstPayment?.status as string)

  const metadata = (order.metadata as Record<string, unknown> | undefined) || {}
  const isPaid =
    paymentStatus === "captured" ||
    paymentStatus === "authorized" ||
    paymentStatus === "paid" ||
    paymentStatus?.toLowerCase() === "captured" ||
    paymentStatus?.toLowerCase() === "authorized" ||
    paymentStatus?.toLowerCase() === "paid" ||
    isDeliveredOrCompleted ||
    order.fulfillment_status === "shipped" ||
    order.fulfillment_status === "fulfilled" ||
    order.fulfillment_status?.toLowerCase() === "shipped" ||
    order.fulfillment_status?.toLowerCase() === "fulfilled" ||
    metadata.xendit_payment_status === "PAID" ||
    firstPaymentData?.status === "PAID" ||
    firstPaymentData?.status === "SETTLED" ||
    hasCapturedOrAuthorizedSession

  // Stage 1: Belum Lunas (!isPaid && !isCanceled)
  const isUnpaid = !isPaid && !isCanceled

  // Stage 2: Sudah Lunas / Sedang Dikirim (isPaid && !isDeliveredOrCompleted && !isCanceled)
  const _isPaidButNotDelivered = isPaid && !isDeliveredOrCompleted && !isCanceled
  void _isPaidButNotDelivered

  // Stage 3: Sudah Diterima / Selesai (isDeliveredOrCompleted && !isCanceled)
  const isDeliveredCompleted = isDeliveredOrCompleted && !isCanceled

  const latestReturnRequest = (returnRequests[0] || metadata.return_request) as Record<string, unknown> | undefined

  const metaReturnReq = metadata.return_request as Record<string, unknown> | undefined
  const isRefundCompleted =
    latestReturnRequest?.status === "selesai" ||
    latestReturnRequest?.status === "selesai_refund" ||
    latestReturnRequest?.status === "completed" ||
    latestReturnRequest?.status === "refunded" ||
    order.payment_status === "refunded" ||
    metaReturnReq?.status === "selesai" ||
    metaReturnReq?.status === "selesai_refund" ||
    metaReturnReq?.status === "completed" ||
    metaReturnReq?.status === "refunded"

  const returnReqItems = (latestReturnRequest?.items as Record<string, unknown>[]) || []
  const refundAmount = returnReqItems.reduce((sum: number, rItem: Record<string, unknown>) => {
    const oItem = (order.items || []).find((oi: HttpTypes.StoreOrderLineItem) => oi.id === rItem.id || oi.product_title === rItem.title || oi.variant_title === rItem.title)
    const price = oItem?.unit_price ?? oItem?.total ?? 0
    const qty = typeof rItem.quantity === "number" ? rItem.quantity : 1
    return sum + (price * qty)
  }, 0) || order.total || 0

  const bankAccount = (latestReturnRequest?.bank_account as string) || (latestReturnRequest?.is_xendit ? "Otomatis via Xendit" : ((metadata.return_request as Record<string, unknown>)?.bank_account as string || "-"))

  useEffect(() => {
    if (latestReturnRequest) {
      setCourierName((latestReturnRequest.courier_name as string) || "")
      setTrackingNumber((latestReturnRequest.tracking_number as string) || "")
    }
  }, [latestReturnRequest])

  const handleTrackingSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!courierName.trim() || !trackingNumber.trim()) {
      setTrackingError("Nama kurir dan nomor resi wajib diisi.")
      return
    }
    setSubmittingTracking(true)
    setTrackingError(null)
    try {
      const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
      const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""
      const res = await fetch(`${backendUrl}/store/orders/${order.id}/return-request/${latestReturnRequest?.id}/tracking`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-publishable-api-key": publishableKey,
        },
        body: JSON.stringify({
          courier_name: courierName,
          tracking_number: trackingNumber,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setTrackingSuccess(true)
        setReturnRequests((prev) => prev.map((r: Record<string, unknown>) => r.id === latestReturnRequest?.id ? data.return_request : r))
        setTimeout(() => setTrackingSuccess(false), 3000)
      } else {
        setTrackingError(data.message || "Gagal menyimpan resi pengembalian.")
      }
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : "Terjadi kesalahan jaringan."
      setTrackingError(errMessage)
    } finally {
      setSubmittingTracking(false)
    }
  }

  return (
    <div className="flex flex-col justify-center gap-y-6 max-w-4xl mx-auto py-8">
      <div className="flex flex-col small:flex-row gap-4 justify-between items-start small:items-center bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-800">Detail Pesanan</span>
          <h1 className="text-2xl font-bold text-stone-900 mt-1">
            Pesanan #{order.id ? `KK-${order.id.slice(-6).toUpperCase()}` : `#${order.display_id}`}
          </h1>
        </div>
        <LocalizedClientLink
          href="/account/orders"
          className="inline-flex items-center gap-2 rounded-xl border border-stone-200 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 transition-colors shadow-sm"
          data-testid="back-to-overview-button"
        >
          ← Kembali ke Daftar Pesanan
        </LocalizedClientLink>
      </div>

      {/* Stage 1: Belum Lunas (!isPaid && !isCanceled) -> Tampilkan Xendit Payment Banner */}
      {isUnpaid && invoiceUrl && (
        <div className="rounded-2xl border border-amber-900/40 bg-amber-50/70 p-6 flex flex-col small:flex-row items-center justify-between gap-4 shadow-sm" data-testid="xendit-continue-payment-banner">
          <div>
            <p className="font-bold text-amber-900 text-base">Menunggu Pembayaran Xendit</p>
            <p className="text-sm text-stone-600 mt-0.5">Pesanan Anda belum dibayar. Silakan lanjutkan pembayaran.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (invoiceUrl) {
                window.location.href = invoiceUrl
              }
            }}
            className="rounded-xl bg-amber-900 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-950 shrink-0 transition-colors text-center cursor-pointer shadow-sm"
            data-testid="xendit-continue-payment-link"
          >
            Lanjutkan Pembayaran Xendit
          </button>
        </div>
      )}

      {/* Stage 3: Sudah Diterima / Selesai (isDeliveredOrCompleted && !isCanceled) -> Tampilkan Tombol Ajukan Retur & Info Ulasan */}
      {isDeliveredCompleted && !latestReturnRequest && (
        <div className="rounded-2xl border border-amber-900/30 bg-amber-50/50 p-6 flex flex-col small:flex-row items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="font-bold text-amber-900 text-base">Ada kendala dengan produk pesanan ini?</p>
            <p className="text-sm text-stone-600 mt-0.5">Anda dapat mengajukan retur atau komplain karena pesanan berstatus &ldquo;{statusIndonesian}&rdquo;.</p>
          </div>
          <button
            onClick={() => setReturnModalOpen(true)}
            className="rounded-xl bg-amber-900 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-950 shrink-0 transition-colors cursor-pointer shadow-sm"
            data-testid="request-return-button"
          >
            Ajukan Retur / Komplain
          </button>
        </div>
      )}

      {latestReturnRequest && (
        <div className="rounded-2xl border border-amber-900 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-col small:flex-row items-start small:items-center justify-between gap-3 border-b border-stone-100 pb-4">
            <div>
              <h2 className="font-bold text-lg text-amber-900">Status Pengajuan Retur & Refund</h2>
              <p className="text-xs text-stone-500">ID Pengajuan: {latestReturnRequest.id as string}</p>
            </div>
            <div>
              <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                latestReturnRequest.status === "disetujui" ? "bg-emerald-100 text-emerald-800" :
                latestReturnRequest.status === "ditolak" ? "bg-rose-100 text-rose-800" :
                latestReturnRequest.status === "selesai" || latestReturnRequest.status === "selesai_refund" || latestReturnRequest.status === "completed" || latestReturnRequest.status === "refunded" ? "bg-purple-100 text-purple-800" :
                "bg-amber-100 text-amber-800"
              }`}>
                {latestReturnRequest.status === "disetujui" ? "Disetujui - Silakan Kirim Barang" :
                 latestReturnRequest.status === "ditolak" ? "Ditolak" :
                 latestReturnRequest.status === "selesai" || latestReturnRequest.status === "selesai_refund" || latestReturnRequest.status === "completed" || latestReturnRequest.status === "refunded" ? "Refund Selesai" :
                 "Menunggu Konfirmasi Admin"}
              </span>
            </div>
          </div>

          {isRefundCompleted && (
            <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 space-y-1.5" data-testid="refund-completed-info-status">
              <p className="font-bold text-sm flex items-center gap-1.5 text-purple-900">
                <span>✓</span> Dana telah dikembalikan (Refund Selesai)
              </p>
              <div className="text-xs space-y-1 text-purple-800">
                <p>Nominal Refund: <strong className="font-semibold">{convertToLocale({ amount: refundAmount, currency_code: order.currency_code || "idr" })}</strong></p>
                <p>Nomor Rekening Tujuan: <strong className="font-mono">{bankAccount}</strong></p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Item yang Diretur / Komplain</p>
              <ul className="mt-2 space-y-1.5">
                {((latestReturnRequest.items as Record<string, unknown>[]) || []).map((it: Record<string, unknown>, idx: number) => (
                  <li key={idx} className="text-stone-900 font-medium">
                    • {(it.title as string) || (it.product_title as string)} ({(it.quantity as number)}x)
                  </li>
                ))}
              </ul>
              <p className="text-xs text-stone-500 mt-2 italic">Alasan: &ldquo;{latestReturnRequest.reason as string}&rdquo;</p>
              {latestReturnRequest.evidence_url as string && (
                <div className="mt-2">
                  <a href={latestReturnRequest.evidence_url as string} target="_blank" rel="noreferrer" className="text-xs text-blue-600 underline font-medium">
                    Lihat Bukti Foto/Video Terlampir ↗
                  </a>
                </div>
              )}
            </div>

            <div className="bg-stone-50 p-4 rounded-xl space-y-2 border border-stone-200">
              <div className="flex justify-between text-xs">
                <span className="text-stone-500">Estimasi Dana Refund:</span>
                <span className="font-bold text-amber-900">
                  {convertToLocale({
                    amount: ((latestReturnRequest.items as Record<string, unknown>[]) || []).reduce((sum: number, rItem: Record<string, unknown>) => {
                      const oItem = (order.items || []).find((oi: HttpTypes.StoreOrderLineItem) => oi.id === rItem.id || oi.product_title === rItem.title)
                      const price = oItem?.unit_price ?? oItem?.total ?? 0
                      return sum + (price * ((rItem.quantity as number) || 1))
                    }, 0),
                    currency_code: order.currency_code || "idr"
                  })}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-stone-500">Tujuan Refund:</span>
                <span className="font-mono font-semibold text-stone-900">
                  {(latestReturnRequest.bank_account as string) || (latestReturnRequest.is_xendit ? "Otomatis via Xendit" : "-")}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-stone-100 pt-4 space-y-3">
            <p className="text-xs font-semibold text-stone-900 uppercase tracking-wider">Instruksi Pengembalian Barang:</p>
            <p className="text-sm text-stone-600 leading-relaxed">
              Kirim paket produk yang akan diretur ke alamat gudang kami: <br />
              <strong className="text-stone-900">Toko Kopi Kelana - Gudang Retur (Jl. Kopi Kelana No. 88, Malang, Jawa Timur)</strong>.<br />
              <span className="text-amber-800 font-medium mt-1 block">
                Biaya ongkir pengembalian ditanggung Penjual jika produk cacat/salah kirim (sertakan bukti struk ongkir untuk diganti saat refund), atau ditanggung Pembeli jika pengembalian karena berubah pikiran.
              </span>
            </p>

            {latestReturnRequest.status === "disetujui" ? (
              <form onSubmit={handleTrackingSubmit} className="mt-4 bg-stone-50 p-6 rounded-xl border border-stone-200 space-y-4">
                <p className="text-xs font-bold text-amber-900 uppercase tracking-wider">Form Input Nama Kurir & Nomor Resi Pengembalian</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-stone-600 block mb-1">Nama Kurir (contoh: JNE, J&T, SiCepat)</label>
                    <input
                      type="text"
                      value={courierName}
                      onChange={(e) => setCourierName(e.target.value)}
                      placeholder="Nama Kurir"
                      className="w-full rounded-xl border border-stone-200 p-3 text-sm bg-white focus:outline-none focus:border-amber-900 shadow-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-stone-600 block mb-1">Nomor Resi Pengembalian (AWB)</label>
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="Nomor Resi"
                      className="w-full rounded-xl border border-stone-200 p-3 text-sm bg-white focus:outline-none focus:border-amber-900 shadow-sm"
                      required
                    />
                  </div>
                </div>
                {trackingError && <p className="text-xs text-rose-600">{trackingError}</p>}
                {trackingSuccess && <p className="text-xs text-emerald-600 font-semibold">Resi pengembalian berhasil disimpan!</p>}
                <div className="flex flex-col small:flex-row justify-between items-start small:items-center pt-2 gap-3">
                  {latestReturnRequest.tracking_number as string && (
                    <span className="text-xs text-emerald-700 font-medium">
                      ✓ Resi tersimpan: {latestReturnRequest.courier_name as string} - {latestReturnRequest.tracking_number as string}
                    </span>
                  )}
                  <button
                    type="submit"
                    disabled={submittingTracking}
                    className="rounded-xl bg-amber-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-amber-950 transition-colors disabled:opacity-50 ml-auto cursor-pointer shadow-sm"
                  >
                    {submittingTracking ? "Menyimpan..." : "Simpan Resi Pengembalian"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="pt-2">
                {isDeliveredCompleted && (
                  <button
                    onClick={() => setReturnModalOpen(true)}
                    className="rounded-xl border border-amber-900 px-5 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-50 transition-colors cursor-pointer shadow-sm"
                  >
                    Ajukan Retur Lainnya
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <div
        className="flex flex-col gap-6 bg-white rounded-2xl border border-stone-200 p-6 small:p-8 shadow-sm w-full"
        data-testid="order-details-container"
      >
        <OrderDetails order={order} showStatus />
        <div className="border-t border-stone-100 pt-6">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-900 mb-4">Produk yang Dibeli</h2>
          <Items
            order={order}
            isCompletedOrder={isDeliveredCompleted}
            onReviewClick={(item) => setReviewItem(item)}
            reviewedProductIds={reviewedProductIds}
          />
        </div>
        <div className="border-t border-stone-100 pt-6">
          <ShippingDetails order={order} />
        </div>
        <div className="border-t border-stone-100 pt-6">
          <OrderSummary order={order} />
        </div>
        <div className="border-t border-stone-100 pt-6">
          <PaymentDetails order={order} />
        </div>
        <div className="border-t border-stone-100 pt-6">
          <Help />
        </div>
      </div>

      <ReturnRequestModal
        order={order}
        isOpen={returnModalOpen}
        close={() => setReturnModalOpen(false)}
      />

      {reviewItem && (
        <ProductReviewModal
          item={reviewItem}
          isOpen={!!reviewItem}
          close={() => setReviewItem(null)}
          onReviewSuccess={(productId, reviewDetails) => {
            setReviewedProductIds((prev) => ({
              ...prev,
              [productId]: reviewDetails,
            }))
          }}
        />
      )}
    </div>
  )
}

export default OrderDetailsTemplate
