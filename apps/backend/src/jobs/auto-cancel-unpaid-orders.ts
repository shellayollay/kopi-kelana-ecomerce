import { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { cancelOrderWorkflow } from "@medusajs/medusa/core-flows"

const UNPAID_TIMEOUT_HOURS = 1

export default async function autoCancelUnpaidOrdersJob(
  container: MedusaContainer
) {
  const logger: any = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query: any = container.resolve(ContainerRegistrationKeys.QUERY)

  const cutoff = new Date(Date.now() - UNPAID_TIMEOUT_HOURS * 60 * 60 * 1000)

  const { data: orders } = await query.graph({
    entity: "order",
    fields: [
      "id",
      "display_id",
      "status",
      "created_at",
      "payment_collections.status",
    ],
  })

  const expiredUnpaidOrders = (Array.isArray(orders) ? orders : []).filter(
    (o: any) => {
      if (o.status !== "pending") return false
      const createdAt = new Date(o.created_at)
      if (Number.isNaN(createdAt.getTime()) || createdAt > cutoff) return false

      const collections = Array.isArray(o.payment_collections)
        ? o.payment_collections
        : []
      const isPaid = collections.some((pc: any) =>
        ["captured", "completed"].includes(
          String(pc.status || "").toLowerCase()
        )
      )
      return !isPaid
    }
  )

  if (expiredUnpaidOrders.length === 0) {
    logger.info(
      `[auto-cancel-unpaid-orders] Tidak ada pesanan belum dibayar yang melewati ${UNPAID_TIMEOUT_HOURS} jam.`
    )
    return
  }

  for (const order of expiredUnpaidOrders) {
    try {
      await cancelOrderWorkflow(container).run({
        input: {
          order_id: order.id,
        },
      })
      logger.info(
        `[auto-cancel-unpaid-orders] Order #${order.display_id} (${order.id}) dibatalkan otomatis & reservasi stok dilepas.`
      )
    } catch (err) {
      logger.warn(
        `[auto-cancel-unpaid-orders] Gagal membatalkan order #${order.display_id}: ${String(err)}`
      )
    }
  }
}

export const config = {
  name: "auto-cancel-unpaid-orders",
  schedule: "*/15 * * * *",
}
