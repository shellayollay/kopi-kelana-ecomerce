import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import fs from "fs"
import path from "path"
import nodemailer from "nodemailer"

type BroadcastRecord = {
  id: string
  subject: string
  segment: string
  recipients_count: number
  sent_at: string
  status: string
}

const LOG_PATH = path.join(process.cwd(), "data", "broadcasts.json")

function readLogs(): BroadcastRecord[] {
  if (!fs.existsSync(LOG_PATH)) return []
  try {
    return JSON.parse(fs.readFileSync(LOG_PATH, "utf-8"))
  } catch {
    return []
  }
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  return res.json({ broadcasts: readLogs() })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const body = (req.body || {}) as {
      subject?: string
      message?: string
      segment?: string
      custom_emails?: string
    }

    const subject = (body.subject || "").trim()
    const message = (body.message || "").trim()
    const segment = body.segment || "all"

    if (!subject || !message) {
      return res
        .status(400)
        .json({ error: "Judul dan isi pesan promo wajib diisi." })
    }

    let targets: string[] = []
    if (body.custom_emails && body.custom_emails.trim()) {
      targets = body.custom_emails
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean)
    } else {
      const customerModule = req.scope.resolve(Modules.CUSTOMER)
      const customers = await customerModule.listCustomers({}, { take: 200 })
      targets = customers.map((c) => c.email).filter(Boolean)
    }

    if (targets.length === 0) {
      targets = ["member-sandbox@kopikelana.id"]
    }

    const host = process.env.SMTP_HOST || process.env.MAILTRAP_HOST
    const port = Number(process.env.SMTP_PORT || process.env.MAILTRAP_PORT || 2525)
    const user = process.env.SMTP_USER || process.env.MAILTRAP_USER
    const pass = process.env.SMTP_PASS || process.env.MAILTRAP_PASS
    const from = process.env.SMTP_FROM || "promo@kopikelana.id"

    let status = "SIMULATED"
    if (host && user && pass) {
      const transporter = nodemailer.createTransport({
        host,
        port,
        auth: { user, pass },
      })
      await transporter.sendMail({
        from,
        bcc: targets,
        subject,
        text: message,
        html: `<div style="font-family:sans-serif;line-height:1.6">${message.replace(/\n/g, "<br/>")}</div>`,
      })
      status = "SENT_SMTP"
    }

    const record: BroadcastRecord = {
      id: `BC-${Date.now()}`,
      subject,
      segment,
      recipients_count: targets.length,
      sent_at: new Date().toISOString(),
      status,
    }

    const logs = [record, ...readLogs()].slice(0, 30)
    fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true })
    fs.writeFileSync(LOG_PATH, JSON.stringify(logs, null, 2), "utf-8")

    return res.json({ success: true, broadcast: record, broadcasts: logs })
  } catch (error) {
    return res.status(500).json({ error: String(error) })
  }
}
