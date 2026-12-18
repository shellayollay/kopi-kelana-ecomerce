import { HttpTypes } from "@medusajs/types"
import { listProducts } from "@lib/data/products"
import ProductRail from "@modules/home/components/featured-products/product-rail"
import ProductPreview from "@modules/products/components/product-preview"

export type CmsRibbons = {
  flash_sale?: { label?: string; product_ids?: string[] }
  hot_sale?: { label?: string; product_ids?: string[] }
  top_pick?: { label?: string; product_ids?: string[] }
}

async function getCmsRibbons(): Promise<CmsRibbons> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
  ).replace(/\/+$/, "")
  const pubKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

  try {
    const res = await fetch(`${baseUrl}/store/cms`, {
      headers: pubKey ? { "x-publishable-api-key": pubKey } : undefined,
      cache: "no-store",
    })
    if (!res.ok) return {}
    const data = await res.json()
    return data?.ribbons || {}
  } catch {
    return {}
  }
}

export default async function FeaturedProducts({
  collections,
  region,
}: {
  collections: HttpTypes.StoreCollection[]
  region: HttpTypes.StoreRegion
}) {
  const ribbons = await getCmsRibbons()
  const groups = [
    {
      label: ribbons.flash_sale?.label || "Flash Sale",
      ids: ribbons.flash_sale?.product_ids || [],
      badgeClass: "bg-red-600 text-white",
    },
    {
      label: ribbons.hot_sale?.label || "Hot Sale",
      ids: ribbons.hot_sale?.product_ids || [],
      badgeClass: "bg-amber-600 text-white",
    },
    {
      label: ribbons.top_pick?.label || "Top Pick",
      ids: ribbons.top_pick?.product_ids || [],
      badgeClass: "bg-emerald-700 text-white",
    },
  ]

  const allSelectedIds = Array.from(new Set(groups.flatMap((g) => g.ids)))
  let selectedProducts: HttpTypes.StoreProduct[] = []

  if (allSelectedIds.length > 0) {
    const {
      response: { products },
    } = await listProducts({
      regionId: region.id,
      queryParams: {
        id: allSelectedIds,
        limit: 50,
        fields: "*variants.calculated_price",
      },
    })
    selectedProducts = products || []
  }

  return (
    <>
      <li className="content-container py-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {groups.map((g) => (
            <span
              key={g.label}
              className="rounded-full border border-ui-border-base bg-ui-bg-subtle px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-kelana-ink"
            >
              {g.label} ({g.ids.length})
            </span>
          ))}
        </div>

        {selectedProducts.length > 0 && (
          <ul className="grid grid-cols-2 small:grid-cols-4 medium:grid-cols-5 gap-x-4 gap-y-6">
            {selectedProducts.map((product) => {
              const badges = groups.filter((g) => g.ids.includes(product.id))
              return (
                <li
                  key={product.id}
                  className="relative [&_[class*='left-']]:hidden"
                >
                  {badges.length > 0 && (
                    <div className="pointer-events-none absolute right-2 top-2 z-20 flex flex-col items-end gap-1">
                      {badges.map((b) => (
                        <span
                          key={b.label}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow ${b.badgeClass}`}
                        >
                          {b.label}
                        </span>
                      ))}
                    </div>
                  )}
                  <ProductPreview product={product} region={region} isFeatured />
                </li>
              )
            })}
          </ul>
        )}
      </li>

      {(Array.isArray(collections) ? collections : []).map((collection) => (
        <li key={collection.id}>
          <ProductRail
            collection={collection}
            region={region}
            ribbons={ribbons}
          />
        </li>
      ))}
    </>
  )
}
