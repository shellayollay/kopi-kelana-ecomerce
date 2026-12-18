import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OrderSummaryProps = {
  order: HttpTypes.StoreOrder
}

const OrderSummary = ({ order }: OrderSummaryProps) => {
  const format = (amount?: number | null) =>
    convertToLocale({
      amount: amount ?? 0,
      currency_code: order.currency_code,
    })

  return (
    <div>
      <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-900">
        Ringkasan Pesanan
      </h2>
      <div className="mt-4 flex flex-col gap-y-2.5 text-sm text-stone-600">
        <div className="flex items-center justify-between">
          <span>Subtotal</span>
          <span className="font-medium text-stone-900">{format(order.subtotal)}</span>
        </div>
        {order.discount_total > 0 && (
          <div className="flex items-center justify-between">
            <span>Diskon</span>
            <span className="font-medium text-amber-900">
              - {format(order.discount_total)}
            </span>
          </div>
        )}
        {order.gift_card_total > 0 && (
          <div className="flex items-center justify-between">
            <span>Kartu hadiah</span>
            <span className="font-medium text-amber-900">
              - {format(order.gift_card_total)}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span>Pengiriman</span>
          <span className="font-medium text-stone-900">
            {order.shipping_total ? format(order.shipping_total) : "Gratis"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span>Pajak</span>
          <span className="font-medium text-stone-900">{format(order.tax_total)}</span>
        </div>
      </div>
      <div className="my-4 h-px w-full border-b border-dashed border-stone-200" />
      <div className="flex items-center justify-between text-base font-bold text-stone-900">
        <span>Total Pembayaran</span>
        <span>{format(order.total)}</span>
      </div>
    </div>
  )
}

export default OrderSummary