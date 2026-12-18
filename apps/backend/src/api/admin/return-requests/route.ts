import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const filePath = path.join(process.cwd(), "data", "return-requests.json")
    if (!fs.existsSync(filePath)) {
      return res.json({ return_requests: [] })
    }
    const data = fs.readFileSync(filePath, "utf-8")
    return res.json({ return_requests: JSON.parse(data) })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}
