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
    const flashSales = JSON.parse(data)
    
    // Filter active flash sales
    const now = new Date()
    const active = flashSales.filter((fs: any) => {
      if (fs.is_active === false) return false
      const start = new Date(fs.startsAt || fs.start_date || 0)
      const end = new Date(fs.expiresAt || fs.end_date || 8640000000000)
      return now >= start && now <= end
    })

    let productsMap = new Map()
    try {
      const query = req.scope.resolve("query") as any
      if (query && typeof query.graph === "function") {
        const { data: products } = await query.graph({
          entity: "product",
          fields: [
            "id",
            "title",
            "handle",
            "thumbnail",
            "variants.id",
            "variants.title",
            "variants.prices.*",
          ],
        })
        if (Array.isArray(products)) {
          for (const p of products) {
            productsMap.set(p.id, p)
          }
        }
      }
    } catch (e) {
      // fallback
    }

    const enriched = active.map((fs: any) => {
      const productIds = fs.productIds || []
      const items = fs.items || []
      const allIds = Array.from(new Set([...productIds, ...items.map((i: any) => i.product_id)]))
      
      const enrichedProducts = allIds.map((id) => {
        const product = productsMap.get(id)
        if (!product) return { id, title: "Produk", thumbnail: null, variants: [] }
        
        const itemConfig = items.find((i: any) => i.product_id === id)
        const discountType = itemConfig?.discount_type || "percentage"
        const discountValue = Number(itemConfig?.discount_value ?? fs.discountPercentage ?? 15)

        const enrichedVariants = (product.variants || []).map((v: any) => {
          const prices = v.prices || []
          const priceObj = prices[0] || { amount: 0, currency_code: "idr" }
          const originalAmount = Number(priceObj.amount || 0)
          
          let promoAmount = originalAmount
          if (discountType === "percentage") {
            promoAmount = Math.max(0, originalAmount * (1 - discountValue / 100))
          } else {
            promoAmount = Math.max(0, originalAmount - discountValue)
          }

          return {
            ...v,
            original_amount: originalAmount,
            promo_amount: promoAmount,
            discount_percentage: discountType === "percentage" ? discountValue : Math.round((discountValue / (originalAmount || 1)) * 100),
          }
        })

        return {
          ...product,
          variants: enrichedVariants,
          discount_type: discountType,
          discount_value: discountValue,
        }
      })

      return {
        ...fs,
        products: enrichedProducts,
      }
    })

    res.json({ flashSales: enriched, all: flashSales })
  } catch (error) {
    res.status(500).json({ error: String(error) })
  }
}
