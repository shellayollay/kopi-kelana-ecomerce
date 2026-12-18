import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const startDateStr = String(req.query.startDate || "").trim()
    const endDateStr = String(req.query.endDate || "").trim()

    const startDate = startDateStr ? new Date(`${startDateStr}T00:00:00.000Z`) : null
    const endDate = endDateStr ? new Date(`${endDateStr}T23:59:59.999Z`) : null

    const query: any = req.scope.resolve(ContainerRegistrationKeys.QUERY)

    const { data: allOrders } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "created_at",
        "email",
        "status",
        "total",
        "summary.*",
        "items.id",
        "items.quantity",
        "payment_collections.status",
        "fulfillments.delivered_at",
        "fulfillments.shipped_at",
      ],
    })

    const filteredOrders = (Array.isArray(allOrders) ? allOrders : []).filter(
      (o: any) => {
        if (o.status === "draft") return false
	const rawTotal = Number(o.summary?.current_order_total ?? o.total ?? 0)
if (rawTotal < 1000) return false
	if (String(o.currency_code || "idr").toLowerCase() !== "idr") return false
        const created = new Date(o.created_at)
        if (startDate && created < startDate) return false
        if (endDate && created > endDate) return false
        return true
      }
    )

    let totalRevenue = 0
    let completedOrders = 0
    let canceledOrders = 0
    let pendingOrders = 0

    const salesRows = filteredOrders
      .sort((a: any, b: any) => Number(b.display_id || 0) - Number(a.display_id || 0))
      .map((o: any) => {
        const total = Number(o.summary?.current_order_total ?? o.total ?? 0)
        const rawStatus = String(o.status || "pending")
        const payStatus = o.payment_collections?.[0]?.status || "awaiting"
        const fulfillments = Array.isArray(o.fulfillments) ? o.fulfillments : []
        const isDelivered = fulfillments.some((f: any) => Boolean(f.delivered_at))
        const isShipped = fulfillments.some((f: any) => Boolean(f.shipped_at))

        let displayStatus = rawStatus
        if (rawStatus === "canceled") {
          displayStatus = "Dibatalkan"
          canceledOrders += 1
        } else {
          totalRevenue += total
          if (rawStatus === "completed" || isDelivered) {
            displayStatus = "Selesai / Terkirim"
            completedOrders += 1
          } else if (isShipped) {
            displayStatus = "Dikirim"
            pendingOrders += 1
          } else if (payStatus === "captured" || payStatus === "completed") {
            displayStatus = "Lunas (Diproses)"
            pendingOrders += 1
          } else {
            displayStatus = "Menunggu Bayar"
            pendingOrders += 1
          }
        }

        const itemsCount = Array.isArray(o.items)
          ? o.items.reduce((sum: number, item: any) => sum + Number(item.quantity || 1), 0)
          : 0

        return {
          id: o.id,
          display_id: o.display_id ?? "-",
          date: o.created_at ? new Date(o.created_at).toISOString().slice(0, 10) : "-",
          email: o.email || "-",
          status: displayStatus,
          items_count: itemsCount,
          total,
        }
      })

    const { data: products } = await query.graph({
      entity: "product",
      fields: [
        "id",
        "title",
        "variants.id",
        "variants.title",
        "variants.sku",
        "variants.inventory_items.inventory.location_levels.stocked_quantity",
        "variants.inventory_items.inventory.location_levels.reserved_quantity",
      ],
    })

    const inventoryRows: any[] = []
    for (const p of Array.isArray(products) ? products : []) {
      const variants = Array.isArray(p.variants) ? p.variants : []
      for (const v of variants) {
        let available = 0
        const invLinks = Array.isArray(v.inventory_items) ? v.inventory_items : []
        for (const link of invLinks) {
          const levels = Array.isArray(link.inventory?.location_levels)
            ? link.inventory.location_levels
            : []
          for (const lvl of levels) {
            available +=
              Number(lvl.stocked_quantity || 0) - Number(lvl.reserved_quantity || 0)
          }
        }

        inventoryRows.push({
          product: p.title,
          variant: v.title || "Default",
          sku: v.sku || "-",
          available_stock: available,
        })
      }
    }

    const totalStock = inventoryRows.reduce(
      (acc, r) => acc + Number(r.available_stock || 0),
      0
    )
    const lowStockCount = inventoryRows.filter(
      (r) => Number(r.available_stock || 0) <= 5
    ).length

    return res.json({
      summary: {
        totalOrders: filteredOrders.length,
        completedOrders,
        pendingOrders,
        canceledOrders,
        totalRevenue,
        totalVariants: inventoryRows.length,
        totalStock,
        lowStockCount,
      },
      sales: salesRows,
      inventory: inventoryRows,
    })
  } catch (error) {
    return res.status(500).json({ error: String(error) })
  }
}
