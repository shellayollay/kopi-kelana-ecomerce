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
        "fulfillment_status",
        "status",
        "fulfillments.*",
        "fulfillments.labels.*",
        "shipping_methods.*",
        "metadata",
      ],
      filters: {
        id,
      },
    })

    const order = orders?.[0]
    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    const fulfillments = (order.fulfillments || []) as any[]
    let tracking_number: string | null = null
    let tracking_url: string | null = null
    let courier: string | null = null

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

      if (tNum && !tracking_number) {
        tracking_number = tNum
      }
      if (tUrl && !tracking_url) {
        tracking_url = tUrl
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

    if (!tracking_url && typeof metadata.tracking_url === "string") {
      tracking_url = metadata.tracking_url
    }

    const shippingMethod = order.shipping_methods?.[0] as { name?: string } | undefined
    courier =
      shippingMethod?.name ||
      courier ||
      (typeof metadata.courier === "string" ? metadata.courier : null) ||
      (typeof metadata.shipping_provider === "string" ? metadata.shipping_provider : null) ||
      "Kurir Reguler"

    const status = order.fulfillment_status || "not_fulfilled"

    return res.json({
      tracking_number,
      tracking_url,
      courier,
      status,
    })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}
