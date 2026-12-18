import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getEmailLogs, logEmail } from "../../../services/email-service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const logs = getEmailLogs()
    return res.json({ emailLogs: logs })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const body = req.body as { to?: string; subject?: string; body?: string }
    const to = body.to || "test@example.com"
    const subject = body.subject || "Uji Kirim Email Kopi Kelana"
    const emailBody = body.body || "Ini adalah email uji coba dari Admin Dashboard Kopi Kelana."

    const log = await logEmail({
      to,
      subject,
      body: emailBody,
      type: "test_email",
    })

    if (log.status === "failed") {
      return res.status(400).json({ success: false, error: log.error || "Gagal mengirim email", log })
    }

    return res.json({ success: true, log })
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message })
  }
}
