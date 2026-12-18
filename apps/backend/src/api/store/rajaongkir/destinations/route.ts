import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)

  try {
    const search = (req.query.search as string) || ""
    if (!search || search.trim().length < 3) {
      return res.json({ destinations: [] })
    }

    const apiKey = process.env.RAJAONGKIR_API_KEY
    const baseUrl = (process.env.RAJAONGKIR_BASE_URL || "https://rajaongkir.komerce.id/api/v1").replace(/\/+$/, "")

    const params = new URLSearchParams({
      search: search.trim(),
      limit: "50",
    })

    const response = await fetch(`${baseUrl}/destination/domestic-destination?${params.toString()}`, {
      headers: {
        key: apiKey || "",
        Accept: "application/json",
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      logger.error(`RajaOngkir destination API error (${response.status}): ${errorText}`)
      return res.json({ destinations: [] })
    }

    const payload = (await response.json()) as {
      meta?: { status?: boolean; message?: string }
      data?: any[]
      destinations?: any[]
    }

    if (payload?.meta?.status === false) {
      logger.error(`RajaOngkir destination lookup failed: ${payload.meta.message ?? "Unknown error"}`)
      return res.json({ destinations: [] })
    }

    const rawList = payload.data || payload.destinations || (Array.isArray(payload) ? payload : [])

    const destinations = Array.isArray(rawList)
      ? rawList
          .map((d: any) => ({
            id: d.id ?? d.subdistrict_id ?? d.district_id,
            subdistrict_name: d.subdistrict_name ?? d.subdistrict ?? d.name ?? "",
            district_name: d.district_name ?? d.district ?? "",
            city_name: d.city_name ?? d.city ?? "",
            province_name: d.province_name ?? d.province ?? "",
            zip_code: d.zip_code ?? d.postal_code ?? "",
            label:
              d.label ??
              [
                d.subdistrict_name ?? d.subdistrict ?? d.name,
                d.district_name ?? d.district,
                d.city_name ?? d.city,
                d.province_name ?? d.province,
                d.zip_code ?? d.postal_code,
              ]
                .filter(Boolean)
                .join(", "),
          }))
          .filter((d: any) => d.id)
      : []

    return res.json({ destinations })
  } catch (error: any) {
    logger.error(`RajaOngkir destination lookup exception: ${error?.message ?? error}`)
    return res.json({ destinations: [] })
  }
}
