import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const { id } = req.params
    if (!id) {
      return res.status(400).json({ message: "Missing order ID" })
    }

    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
    const { data: orders } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "email",
        "status",
        "fulfillment_status",
        "payment_status",
        "total",
        "subtotal",
        "tax_total",
        "shipping_total",
        "discount_total",
        "currency_code",
        "metadata",
        "created_at",
        "items.*",
        "items.metadata.*",
        "items.variant.*",
        "items.product.*",
        "fulfillments.*",
        "fulfillments.labels.*",
        "shipping_methods.*",
        "payment_collections.*",
        "payment_collections.payments.*",
      ],
      filters: {
        id,
      },
    })

    const order = orders?.[0]
    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    return res.json({ order })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}
