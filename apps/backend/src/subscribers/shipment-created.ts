import {
  type SubscriberConfig,
  type SubscriberArgs,
} from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { logEmail } from "../services/email-service"

export default async function shipmentCreatedHandler({
  event,
  container,
}: SubscriberArgs<{ id: string; order_id?: string }>) {
  const eventId = event.data?.id
  const orderId = event.data?.order_id
  console.log(`Shipment created event received [ID: ${eventId}, Order ID: ${orderId}]`)

  try {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    
    const { data: orders } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "email",
        "shipping_address.*",
        "customer.*",
        "fulfillments.*",
        "fulfillments.labels.*",
        "shipping_methods.*",
        "metadata",
      ],
    })

    let order = orders?.find((o: any) => 
      o.id === orderId || 
      o.id === eventId || 
      (o.fulfillments || []).some((f: any) => f.id === eventId || f.shipment_id === eventId)
    )

    if (!order && orders && orders.length > 0) {
      order = orders[0]
    }

    if (!order) {
      console.warn("Order not found for shipment.created event")
      return
    }

    const customerEmail = order.email || order.shipping_address?.email || order.customer?.email || "customer@example.com"
    const orderNumber = order.display_id ? `#${order.display_id}` : `#${order.id.slice(-6)}`

    let tracking_number: string | null = null
    let courier: string | null = null
    const fulfillments = (order.fulfillments || []) as any[]
    for (const f of fulfillments) {
      const fData = f.data || {}
      const tNum =
        f.labels?.[0]?.tracking_number ||
        f.tracking_numbers?.[0] ||
        f.tracking_number ||
        (typeof fData.tracking_number === "string" ? fData.tracking_number : null)
      if (tNum && !tracking_number) {
        tracking_number = tNum
      }
      if (f.provider_id && !courier) {
        courier = f.provider_id
      }
    }

    const metadata = (order.metadata || {}) as Record<string, unknown>
    if (!tracking_number) {
      if (typeof metadata.tracking_number === "string") {
        tracking_number = metadata.tracking_number
      } else if (Array.isArray(metadata.tracking_numbers) && typeof metadata.tracking_numbers[0] === "string") {
        tracking_number = metadata.tracking_numbers[0]
      } else if (typeof metadata.resi === "string") {
        tracking_number = metadata.resi
      } else if (typeof metadata.awb === "string") {
        tracking_number = metadata.awb
      }
    }

    const shippingMethod = order.shipping_methods?.[0] as { name?: string } | undefined
    courier =
      shippingMethod?.name ||
      courier ||
      (typeof metadata.courier === "string" ? metadata.courier : null) ||
      (typeof metadata.shipping_provider === "string" ? metadata.shipping_provider : null) ||
      "Kurir Reguler"

    const trackingNumStr = tracking_number || "-"

    logEmail({
      to: customerEmail,
      type: "shipment_created",
      order,
      trackingNumber: trackingNumStr,
      courier,
      status: "sent",
    })
  } catch (error) {
    console.error("Error in shipmentCreatedHandler email notification:", error)
  }
}

export const config: SubscriberConfig = {
  event: "shipment.created",
}
