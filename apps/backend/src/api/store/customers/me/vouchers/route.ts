import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { resolveCustomerAndVip } from "../../../vip/route"
import { ensurePromotionExists } from "../../../../../services/promotion-helper"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const publicVouchers = [
      {
        id: "promo_welcome",
        code: "KELANAWELCOME",
        title: "Diskon Sambutan Kopi Kelana",
        description: "Diskon 10% untuk pembelian pertama kamu.",
        type: "percentage",
        value: 10,
        min_spend: 50000,
        status: "available",
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "promo_weekend",
        code: "WEEKENDKOPI",
        title: "Promo Akhir Pekan",
        description: "Potongan Rp 20.000 untuk minimal belanja Rp 100.000.",
        type: "fixed",
        value: 20000,
        min_spend: 100000,
        status: "available",
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "promo_vip",
        code: "VIPFREESHIP",
        title: "VIP Free Ongkir Voucher",
        description: "Gratis pengiriman khusus member VIP.",
        type: "shipping",
        value: 15000,
        min_spend: 0,
        status: "available",
        expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ]

    const vipResult = await resolveCustomerAndVip(req)
    let customerVouchers: any[] = []

    if (vipResult && Array.isArray(vipResult.vouchers)) {
      customerVouchers = vipResult.vouchers.map((v: any, index: number) => ({
        id: `wallet_vip_${index}`,
        code: v.code,
        title: v.title || `Voucher VIP ${v.code}`,
        description: v.description || `Potongan Rp ${v.discount?.toLocaleString("id-ID") || 25000}`,
        type: v.type || "fixed",
        value: v.discount || 25000,
        status: v.used ? "used" : "available",
        expires_at: v.expires_at || (vipResult.expires_at ? new Date(vipResult.expires_at).toISOString() : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()),
      }))
    }

    const vouchers = [...customerVouchers, ...publicVouchers]
    for (const v of vouchers) {
      await ensurePromotionExists(req.scope, v)
    }
    return res.json({ vouchers })
  } catch (error: any) {
    return res.status(500).json({ error: error.message })
  }
}
