import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"
import { ensurePromotionExists } from "../../../../services/promotion-helper"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body || {}) as { email?: string; pointsToRedeem?: number }
  const email = String(body.email || "").trim().toLowerCase()
  const pointsToRedeem = Number(body.pointsToRedeem || 100)

  if (!email) {
    return res.status(400).json({ error: "Email wajib diisi." })
  }

  const discountValue = pointsToRedeem >= 200 ? 60000 : 25000
  const requiredPoints = pointsToRedeem >= 200 ? 200 : 100

  const filePath = path.join(process.cwd(), "data", "vip.json")
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "Data membership tidak ditemukan." })
  }

  const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"))
  const members = Array.isArray(parsed?.members) ? parsed.members : []
  const idx = members.findIndex(
    (m: any) => String(m.email || "").toLowerCase() === email && m.status === "active"
  )

  if (idx === -1) {
    return res.status(400).json({ error: "Hanya anggota VIP aktif yang dapat menukar poin." })
  }

  const currentPoints = Number(members[idx].points || 0)
  if (currentPoints < requiredPoints) {
    return res.status(400).json({
      error: `Poin belum mencukupi (butuh ${requiredPoints} poin, poin Anda ${currentPoints}).`,
    })
  }

  const voucherCode = `VIP${discountValue / 1000}K-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
  const newVoucher = {
    code: voucherCode,
    discount: discountValue,
    used: false,
    createdAt: new Date().toISOString().slice(0, 10),
  }

  const updatedMember = {
    ...members[idx],
    points: currentPoints - requiredPoints,
    vouchers: [newVoucher, ...(Array.isArray(members[idx].vouchers) ? members[idx].vouchers : [])],
  }
  members[idx] = updatedMember

  fs.writeFileSync(filePath, JSON.stringify({ members }, null, 2), "utf-8")
  await ensurePromotionExists(req.scope, newVoucher)
  return res.json({ voucher: newVoucher, member: updatedMember })
}
