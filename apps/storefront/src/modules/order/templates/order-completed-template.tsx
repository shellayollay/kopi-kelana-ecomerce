import { Heading } from "@modules/common/components/ui"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import OrderSummary from "@modules/order/components/order-summary"
import PaymentDetails from "@modules/order/components/payment-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import { HttpTypes } from "@medusajs/types"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

const card = "rounded-3xl border border-ui-border-base bg-white p-6 small:p-8"
const label = "text-xs font-semibold uppercase tracking-widest text-kelana-ink"

export default function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  return (
    <div className="py-8 small:py-12 min-h-[calc(100vh-64px)]">
      <div
        className="content-container max-w-5xl"
        data-testid="order-complete-container"
      >
        <div className="flex flex-col items-center gap-y-4 pb-10 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-kelana-olive text-white">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </div>
          <Heading
            level="h1"
            className="text-4xl font-bold text-kelana-ink small:text-5xl"
          >
            Terima kasih!
          </Heading>
          <p className="max-w-md text-ui-fg-subtle">
            Pesananmu sudah kami terima. Simpan nomor pesananmu, dan cek
            rinciannya di bawah.
          </p>
        </div>

        <OrderDetails order={order} />

        <div className="mt-6 grid grid-cols-1 gap-6 small:grid-cols-[1fr_380px] small:items-start">
          <section className={card}>
            <h2 className={label}>Produk yang dipesan</h2>
            <div className="mt-2">
              <Items order={order} />
            </div>
          </section>

          <div className="flex flex-col gap-6">
            <section className={card}>
              <OrderSummary order={order} />
            </section>
            <section className={card}>
              <ShippingDetails order={order} />
            </section>
            <section className={card}>
              <PaymentDetails order={order} />
            </section>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 small:flex-row">
          <LocalizedClientLink
            href="/store"
            className="flex h-12 items-center justify-center rounded-full bg-kelana-olive px-8 text-sm font-semibold text-white transition-colors hover:bg-kelana-olive-dark"
          >
            Lanjut belanja
          </LocalizedClientLink>
          <LocalizedClientLink
            href={`/account/orders/details/${order.id}`}
            className="flex h-12 items-center justify-center rounded-full border border-ui-border-base bg-white px-8 text-sm font-semibold text-kelana-ink transition-colors hover:border-kelana-olive hover:text-kelana-olive"
          >
            Lihat pesananku
          </LocalizedClientLink>
        </div>
      </div>
    </div>
  )
}