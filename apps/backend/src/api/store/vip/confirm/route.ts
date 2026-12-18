import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { activateVipForCustomer } from "../subscribe/route"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body || {}) as { email?: string; vip_id?: string; external_id?: string }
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
    return res.status(400).json({ error: "Email atau external_id wajib disertakan." })
  }

  let plan = "monthly"
  if (externalId.includes("annual") || externalId.includes("yearly")) {
    plan = "annual"
  }

  const updatedMember = await activateVipForCustomer(req.scope, targetEmail, plan, externalId)
  if (!updatedMember) {
    return res.status(404).json({ error: "Member tidak ditemukan." })
  }

  return res.json({ active: true, member: updatedMember })
}
