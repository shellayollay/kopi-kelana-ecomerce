import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import fs from "fs"
import path from "path"

export async function GET(
  req: MedusaRequest,
  res: MedusaResponse
) {
  try {
    const filePath = path.join(process.cwd(), "data", "flash-sales.json")
    if (!fs.existsSync(filePath)) {
      return res.json({ flashSales: [] })
    }
    const data = fs.readFileSync(filePath, "utf-8")
    res.json({ flashSales: JSON.parse(data) })
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
}

export async function POST(
  req: MedusaRequest,
  res: MedusaResponse
) {
  try {
    const filePath = path.join(process.cwd(), "data", "flash-sales.json")
    const body = req.body as any
    
    let flashSales: any[] = []
    if (fs.existsSync(filePath)) {
      flashSales = JSON.parse(fs.readFileSync(filePath, "utf-8"))
    }

    const newSale = {
      id: body.id || `fs_${Date.now()}`,
      title: body.title || "Flash Sale",
      description: body.description || "",
      discountPercentage: Number(body.discountPercentage) || 15,
      startsAt: body.startsAt || body.start_date || new Date().toISOString(),
      expiresAt: body.expiresAt || body.end_date || new Date(Date.now() + 86400000).toISOString(),
      is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
      productIds: body.productIds || [],
      items: body.items || []
    }

    const index = flashSales.findIndex((f: any) => f.id === newSale.id)
    if (index >= 0) {
      flashSales[index] = newSale
    } else {
      flashSales.push(newSale)
    }

    const dir = path.dirname(filePath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(filePath, JSON.stringify(flashSales, null, 2), "utf-8")

    res.json({ success: true, flashSale: newSale, flashSales })
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
}

export async function DELETE(
  req: MedusaRequest,
  res: MedusaResponse
) {
  try {
    const filePath = path.join(process.cwd(), "data", "flash-sales.json")
    let id = req.query?.id || (req.body as any)?.id
    if (!id && req.url) {
      try {
        const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`)
        id = urlObj.searchParams.get("id") || urlObj.searchParams.get("flash_sale_id") || urlObj.pathname.split("/").pop()
      } catch {}
    }
    if (!id) {
      return res.status(400).json({ error: "Missing flash sale id" })
    }

    if (!fs.existsSync(filePath)) {
      return res.json({ success: true, flashSales: [] })
    }

    let flashSales: any[] = JSON.parse(fs.readFileSync(filePath, "utf-8"))
    flashSales = flashSales.filter((f: any) => f.id !== id)
    fs.writeFileSync(filePath, JSON.stringify(flashSales, null, 2), "utf-8")

    res.json({ success: true, flashSales })
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
}
