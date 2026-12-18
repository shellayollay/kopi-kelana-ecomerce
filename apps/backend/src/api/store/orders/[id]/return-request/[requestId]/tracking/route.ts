import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const { id, requestId } = req.params
    if (!id || !requestId) {
      return res.status(400).json({ message: "Missing order ID or return request ID" })
    }

    const body = req.body as {
      courier_name?: string
      tracking_number?: string
    }

    if (!body.courier_name || !body.courier_name.trim() || !body.tracking_number || !body.tracking_number.trim()) {
      return res.status(400).json({ message: "Nama kurir dan nomor resi wajib diisi" })
    }

    const filePath = path.join(process.cwd(), "data", "return-requests.json")
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "Return requests not found" })
    }

    const requests = JSON.parse(fs.readFileSync(filePath, "utf-8"))
    const index = requests.findIndex((r: any) => r.id === requestId && r.order_id === id)
    if (index === -1) {
      return res.status(404).json({ message: "Return request not found" })
    }

    requests[index].courier_name = body.courier_name.trim()
    requests[index].tracking_number = body.tracking_number.trim()
    requests[index].updated_at = new Date().toISOString()

    fs.writeFileSync(filePath, JSON.stringify(requests, null, 2), "utf-8")

    return res.json({ success: true, return_request: requests[index] })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}
