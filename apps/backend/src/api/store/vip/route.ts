import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"
import { ensurePromotionExists } from "../../../services/promotion-helper"

export async function resolveCustomerAndVip(req: MedusaRequest) {
  const customerModuleService: any = req.scope.resolve("customer")
  const actorId = req.auth_context?.actor_id || (req.headers["x-customer-id"] as string)
  const queryEmail = String(req.query.email || "").trim().toLowerCase()

  let customer: any = null
  let email = queryEmail

  if (actorId) {
    try {
      customer = await customerModuleService.retrieveCustomer(actorId)
      if (customer?.email && !email) {
        email = customer.email.toLowerCase()
      }
    } catch {}
  }

  if (!customer && email) {
    try {
      const customers = await customerModuleService.listCustomers({ email: [email] }, { take: 1 })
      if (customers && customers.length > 0) {
        customer = customers[0]
      }
    } catch {}
  }

  if (customer && !email && customer.email) {
    email = customer.email.toLowerCase()
  }

  let isVip = false
  let vipStatus = "non_vip"
  let tier = "monthly"
  let expiresAt = ""
  let pointsMultiplier = 1
  let memberDiscountPercent = 0
  let shippingDiscount = 0
  let points = customer?.metadata?.points ? Number(customer.metadata.points) : 0
  let vouchers = Array.isArray(customer?.metadata?.vouchers) ? [...customer.metadata.vouchers] : []
  let memberRecord: any = null

  const filePath = path.join(process.cwd(), "data", "vip.json")
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"))
      const members = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.members) ? parsed.members : [])
      const found = members.find((m: any) => 
        (customer?.id && m.id === customer.id) || 
        (email && String(m.email || "").toLowerCase() === email)
      )
      if (found) {
        memberRecord = found
        if (found.status === "active") {
          isVip = true
          vipStatus = "active"
          tier = found.plan === "yearly" || found.plan === "annual" ? "annual" : "monthly"
          expiresAt = found.expiresAt || ""
          points = Number(found.points || points)
          if (Array.isArray(found.vouchers)) {
            for (const v of found.vouchers) {
              if (!vouchers.some((ev: any) => ev.code === v.code)) {
                vouchers.push(v)
              }
            }
          }
          pointsMultiplier = tier === "annual" ? 2 : 1.5
          memberDiscountPercent = tier === "annual" ? 10 : 5
          shippingDiscount = 15000
        }
      }
    } catch {}
  }

  if (!isVip && customer?.metadata?.vip_status === "active") {
    isVip = true
    vipStatus = "active"
    tier = customer.metadata.vip_tier === "annual" || customer.metadata.vip_tier === "yearly" ? "annual" : "monthly"
    expiresAt = customer.metadata.vip_expires_at || ""
    points = Number(customer.metadata.points || points)
    pointsMultiplier = tier === "annual" ? 2 : 1.5
    memberDiscountPercent = tier === "annual" ? 10 : 5
    shippingDiscount = Number(customer.metadata.shipping_discount || 15000)
    if (Array.isArray(customer.metadata.vouchers)) {
      for (const v of customer.metadata.vouchers) {
        if (!vouchers.some((ev: any) => ev.code === v.code)) {
          vouchers.push(v)
        }
      }
    }
  }

  if (isVip && !vouchers.some((v: any) => v.code?.startsWith("VIP"))) {
    const defaultVipVoucher = {
      code: "VIPWELCOME25",
      title: "Voucher Sambutan VIP",
      description: "Potongan Rp 25.000 khusus member VIP.",
      discount: 25000,
      type: "fixed",
      status: "available",
      used: false,
      expires_at: expiresAt ? new Date(expiresAt).toISOString() : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    }
    vouchers.unshift(defaultVipVoucher)
  }

  for (const v of vouchers) {
    await ensurePromotionExists(req.scope, v)
  }

  if (customer && isVip) {
    const meta = customer.metadata || {}
    if (
      meta.vip_status !== "active" ||
      meta.vip_tier !== tier ||
      meta.vip_expires_at !== expiresAt
    ) {
      try {
        await customerModuleService.updateCustomers(customer.id, {
          metadata: {
            ...meta,
            vip_status: "active",
            vip_tier: tier,
            vip_expires_at: expiresAt,
            points,
            vouchers,
            points_multiplier: pointsMultiplier,
            member_discount_percent: memberDiscountPercent,
            shipping_discount: shippingDiscount,
          }
        })
      } catch {}
    }
  }

  return {
    customer,
    email,
    is_vip: isVip,
    active: isVip,
    status: vipStatus,
    tier: tier === "annual" ? "yearly" : tier,
    expires_at: expiresAt,
    points_multiplier: pointsMultiplier,
    member_discount_percent: memberDiscountPercent,
    shipping_discount: shippingDiscount,
    points,
    vouchers,
    member: memberRecord || (isVip ? {
      id: customer?.id || `vip_${Date.now()}`,
      email: email || customer?.email,
      name: customer ? `${customer.first_name || ""} ${customer.last_name || ""}`.trim() || email?.split("@")[0] : (email?.split("@")[0] || "VIP Member"),
      plan: tier === "annual" ? "yearly" : "monthly",
      status: "active",
      expiresAt,
      points,
      benefit: tier === "annual" ? "Gratis ongkir + Diskon member 10% + Poin 2x" : "Potongan ongkir Rp 15.000 + Diskon member 5% + Poin 1,5x",
      vouchers,
    } : null)
  }
}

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
