import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { resolveCustomerAndVip } from "../../../vip/route"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const result = await resolveCustomerAndVip(req)
    return res.json({
      is_vip: result.is_vip,
      active: result.active,
      status: result.status,
      tier: result.tier,
      expires_at: result.expires_at,
      points_multiplier: result.points_multiplier,
      member_discount_percent: result.member_discount_percent,
      shipping_discount: result.shipping_discount,
      member: result.member,
    })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
}
