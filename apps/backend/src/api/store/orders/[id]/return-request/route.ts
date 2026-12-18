import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import fs from "fs"
import path from "path"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const { id } = req.params
    if (!id) {
      return res.status(400).json({ message: "Missing order ID" })
    }

    const filePath = path.join(process.cwd(), "data", "return-requests.json")
    let requests = []
    if (fs.existsSync(filePath)) {
      requests = JSON.parse(fs.readFileSync(filePath, "utf-8"))
    }

    const orderRequests = requests.filter((r: any) => r.order_id === id)
    return res.json({ return_requests: orderRequests })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const { id } = req.params
    if (!id) {
      return res.status(400).json({ message: "Missing order ID" })
    }

    const body = req.body as {
      items?: any[]
      reason?: string
      bank_account?: string
      type?: string
      evidence_url?: string
    }

    if (!body.reason || !body.reason.trim()) {
      return res.status(400).json({ message: "Alasan retur / komplain wajib diisi" })
    }

    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
    const { data: orders } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "email",
        "status",
        "fulfillment_status",
        "payment_status",
        "metadata",
        "payment_collections.*",
        "payment_collections.payments.*"
      ],
      filters: {
        id,
      },
    })

    const order = orders?.[0]
    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    // Check payment method / provider (e.g., if COD or non-Xendit, bank_account is mandatory)
    const payments = order.payment_collections?.flatMap((pc: any) => pc.payments || pc.payment_sessions || []) || []
    const primaryPayment = payments[0]
    const providerId = primaryPayment?.provider_id || ""
    const isXendit = providerId.startsWith("pp_xendit")

    if (!isXendit && (!body.bank_account || !body.bank_account.trim())) {
      return res.status(400).json({ message: "Nomor Rekening / E-Wallet tujuan pengembalian dana wajib diisi untuk pesanan non-Xendit / COD" })
    }

    const newRequest = {
      id: `rr_${Date.now()}`,
      order_id: id,
      display_id: order.display_id,
      customer_email: order.email,
      items: body.items || [],
      reason: body.reason,
      bank_account: body.bank_account || "",
      evidence_url: body.evidence_url || "",
      payment_provider: providerId,
      is_xendit: isXendit,
      type: body.type || "retur",
      status: "pending",
      created_at: new Date().toISOString()
    }

    const filePath = path.join(process.cwd(), "data", "return-requests.json")
    let requests = []
    if (fs.existsSync(filePath)) {
      requests = JSON.parse(fs.readFileSync(filePath, "utf-8"))
    }
    requests.push(newRequest)

    const dir = path.dirname(filePath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(filePath, JSON.stringify(requests, null, 2), "utf-8")

    return res.json({ success: true, return_request: newRequest })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}
