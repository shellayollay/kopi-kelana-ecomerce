import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const city = req.query.city as string
    if (!city) {
      return res.status(400).json({ message: "City query parameter is required" })
    }

    const apiKey = process.env.RAJAONGKIR_API_KEY
    const baseUrl = (process.env.RAJAONGKIR_BASE_URL || "https://rajaongkir.komerce.id/api/v1").replace(/\/+$/, "")

    const params = new URLSearchParams({
      search: city,
      limit: "500",
    })

    const response = await fetch(`${baseUrl}/destination/domestic-destination?${params.toString()}`, {
      headers: {
        key: apiKey || "",
        Accept: "application/json",
      },
    })

    if (!response.ok) {
      return res.status(response.status).json({ message: "Failed to fetch subdistricts from RajaOngkir" })
    }

    const payload = await response.json()
    const destinations = payload.data || payload.subdistricts || []

    const filtered = destinations.filter(
      (d: any) => (d.city_name || d.city)?.toLowerCase() === city.toLowerCase()
    )

    const subdistricts = filtered.map((d: any) => ({
      id: d.id ?? d.subdistrict_id ?? d.district_id,
      subdistrict_name: d.subdistrict_name ?? d.subdistrict ?? d.name,
      district_name: d.district_name ?? d.district,
      city_name: d.city_name ?? d.city,
      province_name: d.province_name ?? d.province,
      zip_code: d.zip_code ?? d.postal_code ?? "",
    }))

    return res.json({ subdistricts })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}
