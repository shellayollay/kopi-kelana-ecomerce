import {
  type SubscriberConfig,
  type SubscriberArgs,
} from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { logEmail } from "../services/email-service"

export default async function orderPlacedHandler({
  event,
  container,
}: SubscriberArgs<{ id: string }>) {
  const orderId = event.data.id
  console.log("Order placed event received for Order ID:", orderId)

  try {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: orders } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "email",
        "status",
        "total",
        "subtotal",
        "tax_total",
        "shipping_total",
        "discount_total",
        "currency_code",
        "created_at",
        "shipping_address.*",
        "customer.*",
        "items.*",
        "items.variant.*",
        "items.product.*",
        "shipping_methods.*",
        "payment_collections.status",
      ],
      filters: { id: orderId },
    })

    const order = orders?.[0]
    if (!order) {
      console.warn("Order not found for order.placed event")
      return
    }

    const customerEmail =
      order.email ||
      order.shipping_address?.email ||
      order.customer?.email ||
      "customer@example.com"

    await logEmail({
      to: customerEmail,
      type: "order_placed",
      order,
      status: "sent",
    })

    const isPaid = (order.payment_collections || []).some((pc: any) =>
      ["captured", "completed"].includes(String(pc.status || "").toLowerCase())
    )
    if (!isPaid) {
      await logEmail({
        to: customerEmail,
        type: "order_unpaid",
        order,
        status: "sent",
      })
    }

    console.log(
      `[OrderPlacedSubscriber] Email confirmation sent/logged for order ${orderId} to ${customerEmail}`
    )
  } catch (error) {
    console.error("Error in orderPlacedHandler email notification:", error)
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
