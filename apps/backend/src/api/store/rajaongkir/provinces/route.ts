import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const apiKey = process.env.RAJAONGKIR_API_KEY
    const baseUrl = (process.env.RAJAONGKIR_BASE_URL || "https://rajaongkir.komerce.id/api/v1").replace(/\/+$/, "")

    const response = await fetch(`${baseUrl}/destination/province`, {
      headers: {
        key: apiKey || "",
        Accept: "application/json",
      },
    })

    if (!response.ok) {
      return res.status(response.status).json({ message: "Failed to fetch provinces from RajaOngkir" })
    }

    const data = await response.json()
    const rawList = data.data || data.provinces || data || []
    const provinces = Array.isArray(rawList)
      ? rawList.map((p: any) => ({
          id: p.id ?? p.province_id,
          name: p.name ?? p.province,
        })).filter((p: any) => p.name)
      : []

    return res.json({ provinces })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}
