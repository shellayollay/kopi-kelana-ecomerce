import { HttpTypes } from "@medusajs/types"
import { getOrderStatusIndonesian, getOrderStatusBadgeColor, OrderStatusIndonesian } from "@lib/util/order-status"
import clsx from "clsx"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}

const infoLabel =
  "text-xs font-semibold uppercase tracking-widest text-stone-500"

const getMappedOrderStatus = (orderObj: HttpTypes.StoreOrder): OrderStatusIndonesian => {
  try {
    const mapped = getOrderStatusIndonesian(orderObj)
    if (mapped === "Menunggu Bayar" || mapped === "Diproses" || mapped === "Dikirim" || mapped === "Selesai") {
      return mapped
    }
    return "Diproses"
  } catch {
    return "Diproses"
  }
}

const formatStatus = (str?: string): string => {
  if (!str || typeof str !== "string") return "_"
  const formatted = str.split("_").join(" ")

  return formatted.slice(0, 1).toUpperCase() + formatted.slice(1)
}

const OrderStatusSection = ({ order }: { order: HttpTypes.StoreOrder }) => {
  const statusIndonesian: OrderStatusIndonesian = getMappedOrderStatus(order)
  const statusColor = getOrderStatusBadgeColor(statusIndonesian)

  const metaReturnReq = order?.metadata?.return_request as Record<string, unknown> | undefined
  const isRefundCompleted =
    metaReturnReq?.status === "selesai" ||
    metaReturnReq?.status === "selesai_refund" ||
    metaReturnReq?.status === "completed" ||
    metaReturnReq?.status === "refunded" ||
    order?.payment_status === "refunded"

  const paymentStatus = isRefundCompleted
    ? "refunded"
    : (order?.payment_status ||
       (order?.payment_collections as Record<string, unknown>[] | undefined)?.[0]?.status ||
       (order?.status === "completed" ? "captured" : "not_paid")) as string

  const fulfillmentStatus = (
    order?.fulfillment_status ||
    ((order?.fulfillments as Record<string, unknown>[] | undefined)?.[0]?.delivered_at
      ? "delivered"
      : (order?.fulfillments as Record<string, unknown>[] | undefined)?.[0]?.shipped_at
      ? "shipped"
      : (order?.fulfillments as Record<string, unknown>[] | undefined)?.length
      ? "fulfilled"
      : "not_fulfilled") ||
    (order?.status === "completed" ? "delivered" : "not_fulfilled")
  ) as string

  return (
    <div className="grid grid-cols-1 gap-4 small:grid-cols-3">
      <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 shadow-sm">
        <p className={infoLabel}>Status pesanan</p>
        <div className="mt-2 flex items-center">
          <span
            className={clsx(
              "px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider",
              statusColor.bg,
              statusColor.text
            )}
            data-testid="order-status"
          >
            {statusIndonesian}
          </span>
        </div>
      </div>
      <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 shadow-sm">
        <p className={infoLabel}>Fulfillment</p>
        <p
          className="mt-2 text-base font-semibold text-stone-900"
          data-testid="order-fulfillment-status"
        >
          {formatStatus(fulfillmentStatus)}
        </p>
      </div>
      <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 shadow-sm">
        <p className={infoLabel}>Status pembayaran</p>
        <p
          className="mt-2 text-base font-semibold text-stone-900"
          data-testid="order-payment-status"
        >
          {formatStatus(paymentStatus)}
        </p>
      </div>
    </div>
  )
}

const OrderDetails = ({ order, showStatus }: OrderDetailsProps) => {
  const orderDate = order?.created_at
    ? new Date(order.created_at).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-"

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 small:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-amber-50/50 p-5 shadow-sm">
          <p className={infoLabel}>Nomor pesanan</p>
          <p className="mt-2 text-2xl font-bold text-amber-900">
            <span data-testid="order-id">
              {order?.id ? `KK-${order.id.slice(-6).toUpperCase()}` : `#${order?.display_id || ""}`}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 shadow-sm">
          <p className={infoLabel}>Tanggal pesan</p>
          <p
            className="mt-2 text-base font-semibold text-stone-900"
            data-testid="order-date"
          >
            {orderDate}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5 shadow-sm">
          <p className={infoLabel}>Email pemesan</p>
          <p
            className="mt-2 break-all text-base font-semibold text-stone-900"
            data-testid="order-email"
          >
            {order?.email}
          </p>
        </div>
      </div>

      {showStatus && order && <OrderStatusSection order={order} />}
    </div>
  )
}

export default OrderDetails
