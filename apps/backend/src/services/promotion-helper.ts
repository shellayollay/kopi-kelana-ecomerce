export async function ensurePromotionExists(
  container: any,
  voucher: { code: string; discount?: number; value?: number; type?: string }
) {
  if (!voucher || !voucher.code) return
  try {
    const promotionModuleService = container.resolve("promotion")
    if (!promotionModuleService) return

    const code = String(voucher.code).trim().toUpperCase()
    if (!code) return

    const existing = await promotionModuleService
      .listPromotions({ code: [code] })
      .catch(() => [])

    if (!existing || existing.length === 0) {
      const discountVal = voucher.discount ?? voucher.value ?? 25000
      const isPercentage = voucher.type === "percentage"
      const isShipping = voucher.type === "shipping"

      const applicationMethod: any = {
        type: isPercentage ? "percentage" : "fixed",
        value: discountVal,
        target_type: isShipping ? "shipping" : "items",
        allocation: "across",
      }

      if (!isPercentage) {
        applicationMethod.currency_code = "idr"
      }

      await promotionModuleService.createPromotions({
        code,
        type: "standard",
        status: "active",
        is_automatic: false,
        application_method: applicationMethod,
      })
    } else {
      const promo = existing[0]
      if (promo.status !== "active") {
        await promotionModuleService
          .updatePromotions([
            {
              id: promo.id,
              status: "active",
            },
          ])
          .catch(() => {})
      }
    }
  } catch (err) {
    console.error("[Promotion Sync] Error ensuring promotion exists:", err)
  }
}
