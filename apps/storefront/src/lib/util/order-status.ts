import { HttpTypes } from "@medusajs/types"

export type OrderStatusIndonesian =
  | "Menunggu Bayar"
  | "Diproses"
  | "Dikirim"
  | "Selesai"
  | "Dibatalkan"

export function getOrderStatusIndonesian(order: HttpTypes.StoreOrder): OrderStatusIndonesian {
  if (!order) {
    return "Menunggu Bayar"
  }

  const paymentStatus = (
    order?.payment_status ||
    (order?.payment_collections as Record<string, unknown>[] | undefined)?.[0]?.status
  ) as string | undefined

  const fulfillmentStatus = (
    order?.fulfillment_status ||
    ((order?.fulfillments as Record<string, unknown>[] | undefined)?.[0]?.delivered_at
      ? "delivered"
      : (order?.fulfillments as Record<string, unknown>[] | undefined)?.[0]?.shipped_at
      ? "shipped"
      : (order?.fulfillments as Record<string, unknown>[] | undefined)?.length
      ? "fulfilled"
      : "not_fulfilled")
  ) as string | undefined

  const orderStatus = order?.status
  const metaReturnReq = (order?.metadata?.return_request as Record<string, unknown> | undefined)
  const isRefundCompleted =
    metaReturnReq?.status === "selesai" ||
    metaReturnReq?.status === "selesai_refund" ||
    metaReturnReq?.status === "completed" ||
    metaReturnReq?.status === "refunded" ||
    paymentStatus === "refunded"

  if (orderStatus === "completed" || fulfillmentStatus === "delivered" || isRefundCompleted) {
    return "Selesai"
  }
if (orderStatus === "canceled" || paymentStatus === "canceled") {
  return "Dibatalkan"
}

  const isPaid =
    paymentStatus === "captured" ||
    paymentStatus === "paid" ||
    paymentStatus === "completed" ||
    orderStatus === "completed"
  if (!isPaid) {
    return "Menunggu Bayar"
  }

  const isShipped =
    fulfillmentStatus === "shipped" ||
    fulfillmentStatus === "partially_shipped" ||
    fulfillmentStatus === "fulfilled" ||
    fulfillmentStatus === "delivered"

  if (isShipped) {
    return "Dikirim"
  }

  return "Diproses"
}

export function getOrderStatusBadgeColor(status: OrderStatusIndonesian): {
  bg: string
  text: string
  badgeColor: "orange" | "blue" | "purple" | "green" | "red"
} {
  switch (status) {
    case "Menunggu Bayar":
      return { bg: "bg-amber-100", text: "text-amber-800", badgeColor: "orange" }
    case "Diproses":
      return { bg: "bg-blue-100", text: "text-blue-800", badgeColor: "blue" }
    case "Dikirim":
      return { bg: "bg-purple-100", text: "text-purple-800", badgeColor: "purple" }
    case "Selesai":
      return { bg: "bg-green-100", text: "text-green-800", badgeColor: "green" }
    case "Dibatalkan":
      return { bg: "bg-red-100", text: "text-red-800", badgeColor: "red" }
  }
}

export function getFulfillmentInfo(order: HttpTypes.StoreOrder) {
  const fulfillments = (order.fulfillments || []) as any[]

  let trackingNumber: string | null = null
  let trackingUrl: string | null = null
  let courierName: string | null = null

  for (const f of fulfillments) {
    const data = f.data || {}
    const tNum =
      f.labels?.[0]?.tracking_number ||
      f.tracking_numbers?.[0] ||
      f.tracking_number ||
      (typeof data.tracking_number === "string" ? data.tracking_number : null)

    const tUrl =
      f.labels?.[0]?.tracking_url ||
      f.tracking_url ||
      (typeof data.tracking_url === "string" ? data.tracking_url : null)

    if (tNum && !trackingNumber) {
      trackingNumber = tNum
    }
    if (tUrl && !trackingUrl) {
      trackingUrl = tUrl
    }
    if (f.provider_id && !courierName) {
      courierName = f.provider_id
    }
  }

  const metadata = (order.metadata || {}) as Record<string, unknown>
  if (!trackingNumber) {
    if (typeof metadata.tracking_number === "string") {
      trackingNumber = metadata.tracking_number
    } else if (Array.isArray(metadata.tracking_numbers) && typeof metadata.tracking_numbers[0] === "string") {
      trackingNumber = metadata.tracking_numbers[0]
    } else if (typeof metadata.resi === "string") {
      trackingNumber = metadata.resi
    } else if (typeof metadata.awb === "string") {
      trackingNumber = metadata.awb
    }
  }

  if (!trackingUrl && typeof metadata.tracking_url === "string") {
    trackingUrl = metadata.tracking_url
  }

  const shippingMethod = order.shipping_methods?.[0] as { name?: string } | undefined
  const finalCourierName =
    shippingMethod?.name ||
    courierName ||
    (typeof metadata.courier === "string" ? metadata.courier : null) ||
    (typeof metadata.shipping_provider === "string" ? metadata.shipping_provider : null) ||
    "Kurir Reguler"

  return {
    trackingNumber,
    trackingUrl,
    courierName: finalCourierName,
    fulfillment: fulfillments[0],
  }
}
