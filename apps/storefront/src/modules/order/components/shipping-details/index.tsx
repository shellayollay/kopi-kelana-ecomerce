"use client"

import { useState, useEffect } from "react"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { Text, Button } from "@modules/common/components/ui"
import { getFulfillmentInfo } from "@lib/util/order-status"

type ShippingDetailsProps = {
  order: HttpTypes.StoreOrder
}

const ShippingDetails = ({ order }: ShippingDetailsProps) => {
  const [copied, setCopied] = useState(false)
  const initialInfo = getFulfillmentInfo(order)
  const [trackingNumber, setTrackingNumber] = useState<string | null>(initialInfo.trackingNumber)
  const [trackingUrl, setTrackingUrl] = useState<string | null>(initialInfo.trackingUrl)
  const [courierName, setCourierName] = useState<string | null>(initialInfo.courierName)

  useEffect(() => {
    const hasFulfillments = order.fulfillments && order.fulfillments.length > 0
    if (!hasFulfillments || !trackingNumber) {
      const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
      const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

      fetch(`${backendUrl}/store/orders/${order.id}/tracking`, {
        headers: {
          "x-publishable-api-key": publishableKey,
          "Accept": "application/json",
        },
      })
        .then(async (res) => {
          if (!res.ok) {
            return null
          }
          return res.json()
        })
        .then((data) => {
          if (data) {
            if (data.tracking_number) {
              setTrackingNumber(data.tracking_number)
            }
            if (data.tracking_url) {
              setTrackingUrl(data.tracking_url)
            }
            if (data.courier) {
              setCourierName(data.courier)
            }
          }
        })
        .catch(() => {})
    }
  }, [order.id, order.fulfillments, trackingNumber])

  const handleCopy = () => {
    if (trackingNumber) {
      navigator.clipboard.writeText(trackingNumber)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div>
      <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-900">
        Pengiriman
      </h2>
      <div className="mt-4 flex flex-col gap-y-5">
        <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-5 flex flex-col gap-4 shadow-sm" data-testid="shipping-tracking-box">
          <div className="flex items-center justify-between">
            <div>
              <Text className="text-xs font-semibold uppercase tracking-widest text-amber-800">
                Kurir Pengiriman
              </Text>
              <Text className="mt-1 text-base font-bold text-stone-900">
                {courierName}
              </Text>
            </div>
          </div>

          <div className="flex flex-col small:flex-row small:items-center small:justify-between gap-3 pt-3 border-t border-stone-200">
            <div>
              <Text className="text-xs font-semibold uppercase tracking-widest text-stone-500">
                Nomor Resi
              </Text>
              <Text className="mt-1 font-mono text-base font-semibold text-stone-900" data-testid="tracking-number">
                {trackingNumber ? trackingNumber : "Belum tersedia"}
              </Text>
            </div>

            {trackingNumber ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="small"
                  onClick={handleCopy}
                  data-testid="copy-tracking-button"
                  className="rounded-xl border-stone-200 shadow-sm"
                >
                  {copied ? "Disalin!" : "Salin Resi"}
                </Button>
                <a
                  href={trackingUrl || `https://www.google.com/search?q=cek+resi+${trackingNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="primary" size="small" data-testid="check-status-button" className="rounded-xl bg-amber-900 text-white hover:bg-amber-950 shadow-sm">
                    Cek Status
                  </Button>
                </a>
              </div>
            ) : (
              <Text className="text-xs text-stone-500 italic">
                Resi akan muncul setelah pesanan dikirim
              </Text>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="flex flex-col" data-testid="shipping-address-summary">
            <Text className="txt-medium-plus font-semibold text-stone-900 mb-1">
              Alamat pengiriman
            </Text>
            <Text className="txt-medium text-stone-600">
              {order.shipping_address?.first_name}{" "}
              {order.shipping_address?.last_name}
            </Text>
            <Text className="txt-medium text-stone-600">
              {order.shipping_address?.address_1}{" "}
              {order.shipping_address?.address_2}
            </Text>
            <Text className="txt-medium text-stone-600">
              {order.shipping_address?.postal_code},{" "}
              {order.shipping_address?.city}
            </Text>
            <Text className="txt-medium text-stone-600">
              {order.shipping_address?.country_code?.toUpperCase()}
            </Text>
          </div>

          <div className="flex flex-col" data-testid="shipping-contact-summary">
            <Text className="txt-medium-plus font-semibold text-stone-900 mb-1">Kontak</Text>
            <Text className="txt-medium text-stone-600">
              {order.shipping_address?.phone}
            </Text>
            <Text className="txt-medium text-stone-600">{order.email}</Text>
          </div>

          <div className="flex flex-col" data-testid="shipping-method-summary">
            <Text className="txt-medium-plus font-semibold text-stone-900 mb-1">
              Metode pengiriman
            </Text>
            <Text className="txt-medium text-stone-600">
              {(order.shipping_methods?.[0] as { name?: string })?.name} (
              <span className="font-semibold text-stone-900">
                {convertToLocale({
                  amount: order.shipping_methods?.[0]?.total ?? 0,
                  currency_code: order.currency_code,
                })}
              </span>
              )
            </Text>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ShippingDetails
