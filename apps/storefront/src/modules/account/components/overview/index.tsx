import ChevronDown from "@modules/common/icons/chevron-down"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Overview = ({ customer, orders }: OverviewProps) => {
  const completion = getProfileCompletion(customer)
  const addressCount = customer?.addresses?.length || 0

  return (
    <div data-testid="overview-page-wrapper">
      <div className="hidden small:block">
        <div className="mb-8">
          <h1
            className="text-3xl font-bold text-kelana-ink"
            data-testid="welcome-message"
            data-value={customer?.first_name}
          >
            Halo, {customer?.first_name}
          </h1>
          {customer?.metadata?.vip_status === "active" && (
            <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-kelana-olive/10 px-4 py-1 text-xs font-bold text-kelana-olive">
              <span>VIP Member ({customer.metadata.vip_tier === "annual" ? "Tahunan" : "Bulanan"})</span>
            </div>
          )}
          <p className="mt-1 text-ui-fg-subtle">
            Kelola profil, alamat, dan pesananmu di sini.
          </p>
        </div>

        <div className="mb-10 grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-ui-border-base p-6">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-ui-fg-subtle">
              Kelengkapan profil
            </h3>
            <div className="mt-3 flex items-end gap-x-2">
              <span
                className="text-4xl font-bold leading-none text-kelana-ink"
                data-testid="customer-profile-completion"
                data-value={completion}
              >
                {completion}%
              </span>
            </div>
            <div className="mt-4 h-1.5 rounded-full bg-ui-bg-subtle">
              <div
                className="h-full rounded-full bg-kelana-olive transition-all duration-500"
                style={{ width: `${completion}%` }}
              />
            </div>
            {completion < 100 && (
              <p className="mt-3 text-small-regular text-ui-fg-subtle">
                Lengkapi nama, nomor telepon, dan alamat tagihan.
              </p>
            )}
            <LocalizedClientLink
              href="/account/profile"
              className="mt-4 inline-block text-sm font-medium text-kelana-olive hover:underline"
            >
              Ubah profil →
            </LocalizedClientLink>
          </div>

          <div className="rounded-2xl border border-ui-border-base p-6">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-ui-fg-subtle">
              Alamat tersimpan
            </h3>
            <div className="mt-3 flex items-end gap-x-2">
              <span
                className="text-4xl font-bold leading-none text-kelana-ink"
                data-testid="addresses-count"
                data-value={addressCount}
              >
                {addressCount}
              </span>
            </div>
            <p className="mt-[1.1rem] text-small-regular text-ui-fg-subtle">
              {addressCount === 0
                ? "Simpan alamat supaya checkout lebih cepat."
                : "Alamat siap dipakai saat checkout."}
            </p>
            <LocalizedClientLink
              href="/account/addresses"
              className="mt-4 inline-block text-sm font-medium text-kelana-olive hover:underline"
            >
              {addressCount === 0 ? "Tambah alamat →" : "Kelola alamat →"}
            </LocalizedClientLink>
          </div>
        </div>

        <div className="flex flex-col gap-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-kelana-ink">
            Pesanan terbaru
          </h3>
          <ul className="flex flex-col gap-y-3" data-testid="orders-wrapper">
            {orders && orders.length > 0 ? (
              orders.slice(0, 5).map((order) => {
                return (
                  <li
                    key={order.id}
                    data-testid="order-wrapper"
                    data-value={order.id}
                  >
                    <LocalizedClientLink
                      href={`/account/orders/details/${order.id}`}
                    >
                      <div className="flex items-center justify-between rounded-2xl border border-ui-border-base p-4 transition-colors hover:border-kelana-olive">
                        <div className="grid flex-1 grid-cols-3 grid-rows-2 gap-x-4 text-small-regular">
                          <span className="font-semibold">Tanggal pesan</span>
                          <span className="font-semibold">Nomor pesanan</span>
                          <span className="font-semibold">Total</span>
                          <span data-testid="order-created-date">
                            {new Date(order.created_at).toLocaleDateString(
                              "id-ID",
                              {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              }
                            )}
                          </span>
                          <span
                            data-testid="order-id"
                            data-value={order.display_id}
                          >
                            {order.id ? `KK-${order.id.slice(-6).toUpperCase()}` : `#${order.display_id}`}
                          </span>
                          <span data-testid="order-amount">
                            {convertToLocale({
                              amount: order.total,
                              currency_code: order.currency_code,
                            })}
                          </span>
                        </div>
                        <button
                          className="flex items-center justify-between"
                          data-testid="open-order-button"
                        >
                          <span className="sr-only">
                            Buka pesanan {order.id ? `KK-${order.id.slice(-6).toUpperCase()}` : `#${order.display_id}`}
                          </span>
                          <ChevronDown className="-rotate-90" />
                        </button>
                      </div>
                    </LocalizedClientLink>
                  </li>
                )
              })
            ) : (
              <li
                className="flex flex-col items-center gap-y-3 rounded-2xl border border-dashed border-ui-border-base px-6 py-10 text-center"
                data-testid="no-orders-message"
              >
                <span className="text-ui-fg-subtle">Belum ada pesanan.</span>
                <LocalizedClientLink
                  href="/store"
                  className="rounded-full bg-kelana-olive px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-kelana-olive-dark"
                >
                  Mulai belanja
                </LocalizedClientLink>
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  let count = 0

  if (!customer) {
    return 0
  }

  if (customer.email) {
    count++
  }

  if (customer.first_name && customer.last_name) {
    count++
  }

  if (customer.phone) {
    count++
  }

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  if (billingAddress) {
    count++
  }

  return (count / 4) * 100
}

export default Overview