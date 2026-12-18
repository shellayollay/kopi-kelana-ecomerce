import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const { id } = req.params
    if (!id) {
      return res.status(400).json({ message: "Missing return request ID" })
    }

    const body = req.body as { status?: string }
    if (!body.status) {
      return res.status(400).json({ message: "Status is required" })
    }

    const filePath = path.join(process.cwd(), "data", "return-requests.json")
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "Return requests data not found" })
    }

    const requests = JSON.parse(fs.readFileSync(filePath, "utf-8"))
    const index = requests.findIndex((r: any) => r.id === id)
    if (index === -1) {
      return res.status(404).json({ message: "Return request not found" })
    }

    requests[index].status = body.status
    requests[index].updated_at = new Date().toISOString()

    fs.writeFileSync(filePath, JSON.stringify(requests, null, 2), "utf-8")

    return res.json({ success: true, return_request: requests[index] })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}
