import {
  type SubscriberConfig,
  type SubscriberArgs,
} from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import fs from "fs"
import path from "path"

export default async function orderCompletedVipHandler({
  event,
  container,
}: SubscriberArgs<{ id: string }>) {
  try {
    const query: any = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: orders } = await query.graph({
      entity: "order",
      fields: ["id", "email", "total", "summary.*", "customer.email"],
      filters: { id: event.data.id },
    })

    const order = orders?.[0]
    if (!order) return

    const email = String(order.email || order.customer?.email || "")
      .trim()
      .toLowerCase()
    if (!email) return

    const total = Number(order.summary?.current_order_total ?? order.total ?? 0)
    const basePoints = Math.floor(total / 10000)
    if (basePoints <= 0) return

    const filePath = path.join(process.cwd(), "data", "vip.json")
    if (!fs.existsSync(filePath)) return

    const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"))
    const members = Array.isArray(parsed?.members) ? parsed.members : []
    const idx = members.findIndex(
      (m: any) => String(m.email || "").toLowerCase() === email && m.status === "active"
    )
    if (idx === -1) return

    const multiplier = members[idx].plan === "yearly" ? 2 : 1.5
    const earnedPoints = Math.round(basePoints * multiplier)

    members[idx] = {
      ...members[idx],
      points: Number(members[idx].points || 0) + earnedPoints,
    }

    fs.writeFileSync(filePath, JSON.stringify({ members }, null, 2), "utf-8")
    console.log(
      `[VIP Points] +${earnedPoints} poin (${multiplier}x) ditambahkan ke ${email}`
    )
  } catch (err) {
    console.error("[VIP Points] Error:", err)
  }
}

export const config: SubscriberConfig = {
  event: "order.completed",
}

