"use client"

import { useEffect, useState } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { convertToLocale } from "@lib/util/money"

type FlashSaleProductVariant = {
  id: string
  title?: string
  original_amount: number
  promo_amount: number
  discount_percentage: number
}

type FlashSaleProduct = {
  id: string
  title: string
  handle: string
  thumbnail?: string
  variants: FlashSaleProductVariant[]
}

type FlashSaleItem = {
  id: string
  title: string
  description: string
  discountPercentage: number
  startsAt: string
  expiresAt: string
  products?: FlashSaleProduct[]
}

export default function FlashSaleBanner({ flashSales }: { flashSales: FlashSaleItem[] }) {
  if (!flashSales || flashSales.length === 0) {
    return null
  }

  const activeSale = flashSales[0]
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 })

  useEffect(() => {
    const calculateTime = () => {
      const difference = new Date(activeSale.expiresAt).getTime() - new Date().getTime()
      if (difference > 0) {
        const hours = Math.floor((difference / (1000 * 60 * 60)))
        const minutes = Math.floor((difference / 1000 / 60) % 60)
        const seconds = Math.floor((difference / 1000) % 60)
        setTimeLeft({ hours, minutes, seconds })
      }
    }
    calculateTime()
    const interval = setInterval(calculateTime, 1000)
    return () => clearInterval(interval)
  }, [activeSale.expiresAt])

  const products = activeSale.products || []

  return (
    <div className="content-container my-8">
      <div className="relative rounded-2xl bg-gradient-to-r from-kelana-olive-dark to-kelana-olive p-6 small:p-8 text-kelana-ivory shadow-lg flex flex-col gap-6 overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col small:flex-row items-start small:items-center justify-between gap-6">
          <div className="flex flex-col gap-y-2">
            <div className="inline-flex items-center gap-x-2">
              <span className="bg-red-500 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full animate-pulse">
                ⚡ Flash Sale {activeSale.discountPercentage}% OFF
              </span>
            </div>
            <h2 className="text-2xl small:text-3xl font-bold">{activeSale.title}</h2>
            <p className="text-small-regular text-kelana-ivory/80 max-w-lg">{activeSale.description}</p>
          </div>

          <div className="flex flex-col items-center small:items-end gap-y-4">
            <div className="flex items-center gap-x-3 text-center">
              <div className="bg-black/30 backdrop-blur-md px-3 py-2 rounded-xl">
                <span className="text-xl font-bold">{String(timeLeft.hours).padStart(2, "0")}</span>
                <span className="block text-[10px] uppercase text-kelana-ivory/70">Jam</span>
              </div>
              <span className="text-xl font-bold">:</span>
              <div className="bg-black/30 backdrop-blur-md px-3 py-2 rounded-xl">
                <span className="text-xl font-bold">{String(timeLeft.minutes).padStart(2, "0")}</span>
                <span className="block text-[10px] uppercase text-kelana-ivory/70">Menit</span>
              </div>
              <span className="text-xl font-bold">:</span>
              <div className="bg-black/30 backdrop-blur-md px-3 py-2 rounded-xl">
                <span className="text-xl font-bold">{String(timeLeft.seconds).padStart(2, "0")}</span>
                <span className="block text-[10px] uppercase text-kelana-ivory/70">Detik</span>
              </div>
            </div>
          </div>
        </div>

        {products.length > 0 && (
          <div className="grid grid-cols-2 medium:grid-cols-4 gap-4 pt-4 border-t border-white/10">
            {products.map((p) => {
              const variant = p.variants?.[0]
              const origPrice = variant ? convertToLocale({ amount: variant.original_amount, currency_code: "idr" }) : null
              const promoPrice = variant ? convertToLocale({ amount: variant.promo_amount, currency_code: "idr" }) : null
              const discountPercent = variant?.discount_percentage || activeSale.discountPercentage

              return (
                <LocalizedClientLink
                  key={p.id}
                  href={`/products/${p.handle}`}
                  className="group bg-white rounded-xl p-3 text-kelana-ink shadow transition-transform hover:-translate-y-1 flex flex-col justify-between"
                >
                  <div className="relative mb-3">
                    <span className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow">
                      -{discountPercent}%
                    </span>
                    <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                      <Thumbnail thumbnail={p.thumbnail} images={[]} size="square" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-small line-clamp-1 group-hover:text-kelana-olive">{p.title}</h3>
                    <div className="mt-2 flex items-baseline gap-x-2">
                      {promoPrice && <span className="font-bold text-kelana-olive text-small">{promoPrice}</span>}
                      {origPrice && origPrice !== promoPrice && (
                        <span className="line-through text-xs text-gray-400">{origPrice}</span>
                      )}
                    </div>
                  </div>
                </LocalizedClientLink>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
