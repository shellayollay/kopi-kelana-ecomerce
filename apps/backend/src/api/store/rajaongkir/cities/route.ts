import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const province = req.query.province as string
    if (!province) {
      return res.status(400).json({ message: "Province query parameter is required" })
    }

    const apiKey = process.env.RAJAONGKIR_API_KEY
    const baseUrl = (process.env.RAJAONGKIR_BASE_URL || "https://rajaongkir.komerce.id/api/v1").replace(/\/+$/, "")

    const params = new URLSearchParams({
      search: province,
      limit: "500",
    })

    const response = await fetch(`${baseUrl}/destination/domestic-destination?${params.toString()}`, {
      headers: {
        key: apiKey || "",
        Accept: "application/json",
      },
    })

    if (!response.ok) {
      return res.status(response.status).json({ message: "Failed to fetch cities from RajaOngkir" })
    }

    const payload = await response.json()
    const destinations = payload.data || payload.cities || []

    const filtered = destinations.filter(
      (d: any) => (d.province_name || d.province)?.toLowerCase() === province.toLowerCase()
    )

    const cities = [...new Set(filtered.map((d: any) => d.city_name || d.city))]
      .filter(Boolean)
      .sort()

    return res.json({ cities })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}
