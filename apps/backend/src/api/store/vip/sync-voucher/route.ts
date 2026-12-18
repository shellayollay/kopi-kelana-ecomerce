import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ensurePromotionExists } from "../../../../services/promotion-helper"
import fs from "fs"
import path from "path"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body || {}) as { code?: string; codes?: string[] }
  const codes = body.codes || (body.code ? [body.code] : [])

  if (codes.length === 0) {
    return res.status(400).json({ error: "Kode voucher wajib diisi." })
  }

  try {
    for (const rawCode of codes) {
      const code = String(rawCode || "").trim().toUpperCase()
      if (!code) continue

      let discount = 25000
      let type = "fixed"

      if (code.includes("60K")) discount = 60000
      else if (code.includes("25K") || code.includes("WELCOME")) discount = 25000
      else if (code.includes("20K")) discount = 20000
      else if (code.includes("10%")) {
        discount = 10
        type = "percentage"
      } else if (code.includes("FREESHIP")) {
        discount = 15000
        type = "shipping"
      }

      const filePath = path.join(process.cwd(), "data", "vip.json")
      if (fs.existsSync(filePath)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"))
          const members = Array.isArray(parsed?.members) ? parsed.members : []
          for (const m of members) {
            if (Array.isArray(m.vouchers)) {
              const found = m.vouchers.find((v: any) => String(v.code || "").toUpperCase() === code)
              if (found) {
                discount = found.discount || found.value || discount
                type = found.type || type
                break
              }
            }
          }
        } catch {}
      }

      await ensurePromotionExists(req.scope, { code, discount, type })
    }

    return res.json({ success: true, synced: codes })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
}
