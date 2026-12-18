import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"
import { ensurePromotionExists } from "../../../../services/promotion-helper"

export async function activateVipForCustomer(container: any, email: string, planInput?: string, externalId?: string) {
  const emailLower = String(email || "").trim().toLowerCase()
  if (!emailLower) return null

  let plan = "monthly"
  if (planInput === "yearly" || planInput === "annual" || (externalId && externalId.includes("annual"))) {
    plan = "annual"
  }

  const expires = new Date()
  expires.setDate(expires.getDate() + (plan === "annual" ? 365 : 30))

  const newWelcomeVoucher = {
    code: "VIPWELCOME25",
    title: "Voucher Sambutan VIP",
    description: "Potongan Rp 25.000 khusus member VIP.",
    discount: 25000,
    type: "fixed",
    status: "available",
    used: false,
    expires_at: expires.toISOString(),
  }

  await ensurePromotionExists(container, newWelcomeVoucher)

  let updatedMember: any = null

  try {
    const customerModuleService: any = container.resolve("customer")
    const customers = await customerModuleService.listCustomers({ email: [emailLower] }, { take: 1 })
    if (customers && customers.length > 0) {
      const cust = customers[0]
      const meta = cust.metadata || {}
      const existingVouchers = Array.isArray(meta.vouchers) ? [...meta.vouchers] : []
      if (!existingVouchers.some((v: any) => v.code === "VIPWELCOME25")) {
        existingVouchers.unshift(newWelcomeVoucher)
      }

      const updatedMeta = {
        ...meta,
        vip_status: "active",
        vip_tier: plan,
        vip_expires_at: expires.toISOString().slice(0, 10),
        points_multiplier: plan === "annual" ? 2 : 1.5,
        member_discount_percent: plan === "annual" ? 10 : 5,
        shipping_discount: 15000,
        vouchers: existingVouchers,
      }

      await customerModuleService.updateCustomers(cust.id, {
        metadata: updatedMeta,
      })

      updatedMember = {
        id: cust.id,
        email: cust.email,
        name: `${cust.first_name || ""} ${cust.last_name || ""}`.trim() || cust.email.split("@")[0],
        plan: plan === "annual" ? "yearly" : "monthly",
        status: "active",
        expiresAt: expires.toISOString().slice(0, 10),
        points: Number(meta.points || 0),
        benefit: plan === "annual" ? "Gratis ongkir + Diskon member 10% + Poin 2x" : "Potongan ongkir Rp 15.000 + Diskon member 5% + Poin 1,5x",
        vouchers: existingVouchers,
      }
    }
  } catch (err) {
    console.error("[VIP Activation] Error updating customer metadata:", err)
  }

  try {
    const filePath = path.join(process.cwd(), "data", "vip.json")
    let members: any[] = []
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"))
      members = Array.isArray(parsed?.members) ? parsed.members : []
    }
    const idx = members.findIndex((m) => String(m.email || "").toLowerCase() === emailLower)
    if (idx !== -1) {
      const existingVouchers = Array.isArray(members[idx].vouchers) ? [...members[idx].vouchers] : []
      if (!existingVouchers.some((v: any) => v.code === "VIPWELCOME25")) {
        existingVouchers.unshift(newWelcomeVoucher)
      }
      members[idx] = {
        ...members[idx],
        status: "active",
        plan: plan === "annual" ? "yearly" : "monthly",
        expiresAt: expires.toISOString().slice(0, 10),
        vouchers: existingVouchers,
      }
      updatedMember = members[idx]
    } else {
      updatedMember = {
        id: `vip_${Date.now()}`,
        email: emailLower,
        name: emailLower.split("@")[0],
        plan: plan === "annual" ? "yearly" : "monthly",
        amount: plan === "annual" ? 1500000 : 150000,
        status: "active",
        expiresAt: expires.toISOString().slice(0, 10),
        points: 0,
        vouchers: [newWelcomeVoucher],
        benefit: plan === "annual" ? "Gratis ongkir + Diskon member 10% + Poin 2x" : "Potongan ongkir Rp 15.000 + Diskon member 5% + Poin 1,5x",
      }
      members.unshift(updatedMember)
    }
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    fs.writeFileSync(filePath, JSON.stringify({ members }, null, 2), "utf-8")
  } catch (err) {
    console.error("[VIP Activation] Error updating vip.json:", err)
  }

  return updatedMember
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body || {}) as {
    email?: string
    name?: string
    plan?: "monthly" | "yearly" | "annual"
  }

  const email = String(body.email || "").trim().toLowerCase()
  if (!email) {
    return res.status(400).json({ error: "Email pelanggan wajib diisi." })
  }

  const plan = body.plan === "yearly" || body.plan === "annual" ? "annual" : "monthly"
  const amount = plan === "annual" ? 1500000 : 150000
  const expires = new Date()
  expires.setDate(expires.getDate() + (plan === "annual" ? 365 : 30))

  let customerId = `cus_guest_${Date.now()}`
  try {
    const customerModuleService: any = req.scope.resolve("customer")
    const customers = await customerModuleService.listCustomers({ email: [email] }, { take: 1 })
    if (customers && customers.length > 0) {
      customerId = customers[0].id
    }
  } catch (e) {}

  const vipId = `vip_${Date.now()}`
  const externalId = `vip__${customerId}__${plan}__${Date.now()}`
  const storeUrl = process.env.NEXT_PUBLIC_BASE_URL || process.env.STORE_CORS?.split(",")[0] || "http://localhost:8000"
  const xenditKey = process.env.XENDIT_SECRET_KEY || ""

  let invoiceUrl = ""
  let invoiceId = ""

  if (xenditKey) {
    try {
      const auth = Buffer.from(`${xenditKey}:`).toString("base64")
      const xRes = await fetch("https://api.xendit.co/v2/invoices", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          external_id: externalId,
          amount,
          payer_email: email,
          description: `Membership VIP Kopi Kelana (${plan === "annual" ? "Tahunan - Gold" : "Bulanan - Silver"})`,
          currency: "IDR",
          success_redirect_url: `${storeUrl}/id/account/vip?payment=success&external_id=${externalId}&vip_paid=${vipId}`,
          failure_redirect_url: `${storeUrl}/id/account/vip?payment=failed`,
        }),
      })
      const xData: any = await xRes.json()
      if (xRes.ok && xData?.invoice_url) {
        invoiceUrl = xData.invoice_url
        invoiceId = xData.id || ""
      }
    } catch (err) {
      console.error("[VIP Xendit] Gagal membuat invoice:", err)
    }
  }

  try {
    const customerModuleService: any = req.scope.resolve("customer")
    const customers = await customerModuleService.listCustomers({ email: [email] }, { take: 1 })
    if (customers && customers.length > 0) {
      const cust = customers[0]
      const meta = cust.metadata || {}
      await customerModuleService.updateCustomers(cust.id, {
        metadata: {
          ...meta,
          vip_status: "pending_payment",
          vip_tier: plan,
          vip_external_id: externalId,
          vip_invoice_url: invoiceUrl,
        }
      })
    }
  } catch (e) {}

  const filePath = path.join(process.cwd(), "data", "vip.json")
  let members: any[] = []
  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"))
      members = Array.isArray(parsed?.members) ? parsed.members : []
    } catch {
      members = []
    }
  }

  const existing = members.find((m) => String(m.email || "").toLowerCase() === email)
  const entry = {
    id: vipId,
    external_id: externalId,
    email,
    name: String(body.name || email.split("@")[0]).trim(),
    plan,
    amount,
    status: invoiceUrl ? "pending_payment" : "active",
    invoiceId,
    invoiceUrl,
    expiresAt: expires.toISOString().slice(0, 10),
    points: Number(existing?.points || 0),
    vouchers: Array.isArray(existing?.vouchers) ? existing.vouchers : [],
    benefit:
      plan === "annual"
        ? "Gratis ongkir + Diskon member 10% + Poin 2x"
        : "Potongan ongkir Rp 15.000 + Diskon member 5% + Poin 1,5x",
  }

  const next = [entry, ...members.filter((m) => String(m.email || "").toLowerCase() !== email)]
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, JSON.stringify({ members: next }, null, 2), "utf-8")

  return res.status(201).json({
    active: entry.status === "active",
    invoice_url: invoiceUrl || null,
    member: entry,
  })
}
