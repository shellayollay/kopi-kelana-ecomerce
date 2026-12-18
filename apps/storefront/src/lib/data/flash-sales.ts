import { sdk } from "@lib/config"

export async function getFlashSales() {
  try {
    const res = await sdk.client.fetch<{
      flashSales: Array<{
        id: string
        title: string
        description: string
        discountPercentage: number
        startsAt: string
        expiresAt: string
        productIds: string[]
      }>
    }>("/store/flash-sales", {
      method: "GET",
      cache: "no-store",
    })
    return res.flashSales || []
  } catch (error) {
    return []
  }
}
