import { Button } from "@modules/common/components/ui"
import { useMemo } from "react"
import clsx from "clsx"

import Thumbnail from "@modules/products/components/thumbnail"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { getOrderStatusIndonesian, getOrderStatusBadgeColor } from "@lib/util/order-status"

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

const OrderCard = ({ order }: OrderCardProps) => {
  const statusIndonesian = getOrderStatusIndonesian(order)
  const statusColor = getOrderStatusBadgeColor(statusIndonesian)

  const numberOfLines = useMemo(() => {
    return (
      order.items?.reduce((acc, item) => {
        return acc + item.quantity
      }, 0) ?? 0
    )
  }, [order])

  const numberOfProducts = useMemo(() => {
    return order.items?.length ?? 0
  }, [order])

  return (
    <div className="bg-white flex flex-col p-6 rounded-2xl border border-stone-200 shadow-sm transition-shadow hover:shadow" data-testid="order-card">
      <div className="flex items-center justify-between mb-3">
        <div className="text-base font-bold text-stone-900">
          <span data-testid="order-display-id">
            {order.id ? `KK-${order.id.slice(-6).toUpperCase()}` : `#${order.display_id}`}
          </span>
        </div>
        <span
          className={clsx(
            "px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider",
            statusColor.bg,
            statusColor.text
          )}
          data-testid="order-status-badge"
        >
          {statusIndonesian}
        </span>
      </div>
      <div className="flex items-center divide-x divide-stone-200 text-xs text-stone-500 mb-4">
        <span className="pr-3" data-testid="order-created-at">
          {new Date(order.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
        </span>
        <span className="px-3 font-semibold text-stone-900" data-testid="order-amount">
          {convertToLocale({
            amount: order.total,
            currency_code: order.currency_code,
          })}
        </span>
        <span className="pl-3">{`${numberOfLines} ${
          numberOfLines > 1 ? "item" : "item"
        }`}</span>
      </div>
      <div className="grid grid-cols-2 small:grid-cols-4 gap-4 my-2">
        {order.items?.slice(0, 3).map((i) => {
          return (
            <div
              key={i.id}
              className="flex flex-col gap-y-2 bg-stone-50/50 p-3 rounded-xl border border-stone-100"
              data-testid="order-item"
            >
              <div className="rounded-lg overflow-hidden border border-stone-200 bg-white">
                <Thumbnail thumbnail={i.thumbnail} images={[]} size="square" />
              </div>
              <div className="flex items-center justify-between text-xs text-stone-700">
                <span
                  className="font-semibold text-stone-900 truncate"
                  data-testid="item-title"
                >
                  {i.title}
                </span>
                <span className="text-stone-500 shrink-0 ml-1" data-testid="item-quantity">({i.quantity}x)</span>
              </div>
            </div>
          )
        })}
        {numberOfProducts > 3 && (
          <div className="w-full h-full flex flex-col items-center justify-center bg-stone-50/50 p-3 rounded-xl border border-stone-100 text-xs text-stone-500">
            <span className="font-semibold text-stone-900">
              + {numberOfLines - 3}
            </span>
            <span>lainnya</span>
          </div>
        )}
      </div>
      <div className="flex justify-end pt-3 mt-2 border-t border-stone-100">
        <LocalizedClientLink href={`/account/orders/details/${order.id}`}>
          <Button data-testid="order-details-link" variant="secondary" className="rounded-xl border-stone-200 shadow-sm text-xs px-4 py-2">
            Lihat Detail Pesanan →
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderCard
