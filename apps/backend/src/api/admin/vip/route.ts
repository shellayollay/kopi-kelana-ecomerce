import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"

type VipMember = {
  id: string
  email: string
  name: string
  plan: "monthly" | "yearly"
  status: "active" | "expired"
  expiresAt: string
  points: number
  benefit: string
}

function getVipFilePath() {
  return path.join(process.cwd(), "data", "vip.json")
}

function readVipMembers(): VipMember[] {
  const filePath = getVipFilePath()
  if (!fs.existsSync(filePath)) return []
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"))
    if (Array.isArray(parsed)) return parsed
    if (Array.isArray(parsed?.members)) return parsed.members
    return []
  } catch {
    return []
  }
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  return res.json({ members: readVipMembers() })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = (req.body || {}) as Partial<VipMember>
  if (!body.email) {
    return res.status(400).json({ error: "Email member wajib diisi." })
  }

  const plan = body.plan === "yearly" ? "yearly" : "monthly"
  const expires = new Date()
  expires.setDate(expires.getDate() + (plan === "yearly" ? 365 : 30))

  const members = readVipMembers()
  const entry: VipMember = {
    id: `vip_${Date.now()}`,
    email: body.email.trim(),
    name: (body.name || body.email.split("@")[0]).trim(),
    plan,
    status: body.status === "expired" ? "expired" : "active",
    expiresAt: body.expiresAt || expires.toISOString().slice(0, 10),
    points: Number(body.points || 0),
    benefit:
      plan === "yearly"
        ? "Gratis ongkir + Diskon member 10% + Poin 2x"
        : "Potongan ongkir Rp 15.000 + Diskon member 5% + Poin 1,5x",
  }

  const next = [entry, ...members.filter((m) => m.email !== entry.email)]
  const filePath = getVipFilePath()
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, JSON.stringify({ members: next }, null, 2), "utf-8")

  return res.status(201).json({ member: entry, members: next })
}
