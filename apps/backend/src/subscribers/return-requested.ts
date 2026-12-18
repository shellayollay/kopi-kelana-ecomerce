import {
  type SubscriberConfig,
  type SubscriberArgs,
} from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { logEmail } from "../services/email-service"

export default async function returnRequestedHandler({
  event,
  container,
}: SubscriberArgs<{ id: string; order_id?: string }>) {
  const eventId = event.data?.id
  const orderId = event.data?.order_id
  console.log(`Return requested event received [ID: ${eventId}, Order ID: ${orderId}]`)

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
        "returns.*",
      ],
    })

    let order = orders?.find((o: any) => 
      o.id === orderId || 
      o.id === eventId || 
      (o.returns || []).some((r: any) => r.id === eventId)
    )

    if (!order && orders && orders.length > 0) {
      order = orders[0]
    }

    if (!order) {
      console.warn("Order not found for order.return_requested event")
      return
    }

    const customerEmail = order.email || order.shipping_address?.email || order.customer?.email || "customer@example.com"

    logEmail({
      to: customerEmail,
      type: "order_return_requested",
      order,
      status: "sent",
    })
  } catch (error) {
    console.error("Error in returnRequestedHandler email notification:", error)
  }
}

export const config: SubscriberConfig = {
  event: "order.return_requested",
}
