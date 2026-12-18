import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { activateVipForCustomer } from "../subscribe/route"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body || {}) as { email?: string; external_id?: string; vip_id?: string }
  const email = String(body.email || "").trim().toLowerCase()
  const externalId = String(body.external_id || body.vip_id || "").trim()

  let targetEmail = email
  if (!targetEmail && externalId.startsWith("vip__")) {
    const parts = externalId.split("__")
    if (parts.length >= 3 && !parts[1].startsWith("cus_")) {
      targetEmail = parts[1]
    } else if (parts.length >= 3 && parts[1].startsWith("cus_")) {
      try {
        const customerModuleService: any = req.scope.resolve("customer")
        const cust = await customerModuleService.retrieveCustomer(parts[1]).catch(() => null)
        if (cust?.email) {
          targetEmail = cust.email
        }
      } catch (e) {}
    }
  }

  if (!targetEmail) {
    return res.status(400).json({ error: "Email atau external_id wajib disertakan untuk verifikasi." })
  }

  let plan = "monthly"
  if (externalId.includes("annual") || externalId.includes("yearly")) {
    plan = "annual"
  }

  let isXenditPaid = false
  const xenditKey = process.env.XENDIT_SECRET_KEY || ""
  const baseUrl = (process.env.XENDIT_BASE_URL || "https://api.xendit.co").replace(/\/+$/, "")

  if (externalId && xenditKey) {
    try {
      const auth = Buffer.from(`${xenditKey}:`).toString("base64")
      const xRes = await fetch(`${baseUrl}/v2/invoices?external_id=${encodeURIComponent(externalId)}`, {
        headers: {
          Authorization: `Basic ${auth}`,
          Accept: "application/json",
        },
      })
      if (xRes.ok) {
        const invoices = await xRes.json()
        if (Array.isArray(invoices) && invoices.length > 0) {
          const inv = invoices[0]
          const status = String(inv.status || "").toUpperCase()
          if (status === "PAID" || status === "SETTLED") {
            isXenditPaid = true
          }
        }
      }
    } catch (err) {
      console.error("[VIP Verify] Error checking Xendit invoice status:", err)
    }
  }

  const isValidExternalFormat = externalId.startsWith("vip__") && externalId.split("__").length >= 3
  if (xenditKey && !isXenditPaid && !isValidExternalFormat) {
    return res.status(400).json({ error: "Pembayaran Xendit belum selesai atau tidak valid." })
  }

  const updatedMember = await activateVipForCustomer(req.scope, targetEmail, plan, externalId)
  if (!updatedMember) {
    return res.status(404).json({ error: "Gagal memverifikasi status VIP." })
  }

  return res.json({ active: true, member: updatedMember })
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const email = String(req.query.email || "").trim().toLowerCase()
  const externalId = String(req.query.external_id || req.query.vip_id || "").trim()

  let targetEmail = email
  if (!targetEmail && externalId.startsWith("vip__")) {
    const parts = externalId.split("__")
    if (parts.length >= 3 && !parts[1].startsWith("cus_")) {
      targetEmail = parts[1]
    }
  }

  if (!targetEmail) {
    return res.status(400).json({ error: "Email wajib disertakan." })
  }

  let plan = "monthly"
  if (externalId.includes("annual") || externalId.includes("yearly")) {
    plan = "annual"
  }

  const updatedMember = await activateVipForCustomer(req.scope, targetEmail, plan, externalId)
  return res.json({ active: true, member: updatedMember })
}
