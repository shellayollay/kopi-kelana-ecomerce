"use client"

import Back from "@modules/common/icons/back"
import FastDelivery from "@modules/common/icons/fast-delivery"

import Accordion from "./accordion"
import { HttpTypes } from "@medusajs/types"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

const ProductTabs = ({ product }: ProductTabsProps) => {
  const tabs = [
    {
      label: "Informasi Produk",
      component: <ProductInfoTab product={product} />,
    },
    {
      label: "Pengiriman",
      component: <ShippingInfoTab />,
    },
  ]

  return (
    <div className="w-full">
      <Accordion type="multiple">
        {tabs.map((tab, i) => (
          <Accordion.Item
            key={i}
            title={tab.label}
            headingSize="medium"
            value={tab.label}
          >
            {tab.component}
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  )
}

const ProductInfoTab = ({ product }: ProductTabsProps) => {
  const dimensions =
    product.length && product.width && product.height
      ? `${product.length} x ${product.width} x ${product.height}`
      : null

  const rows = [
    { label: "Asal", value: product.origin_country },
    { label: "Jenis", value: product.type?.value },
    { label: "Bahan", value: product.material },
    { label: "Berat", value: product.weight ? `${product.weight} g` : null },
    { label: "Dimensi", value: dimensions },
  ].filter((row) => row.value)

  if (!rows.length) {
    return (
      <div className="text-small-regular py-8 text-ui-fg-subtle">
        Belum ada informasi tambahan untuk produk ini.
      </div>
    )
  }

  return (
    <div className="text-small-regular py-8">
      <dl className="grid grid-cols-2 gap-x-8 gap-y-4">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="font-semibold text-kelana-ink">{row.label}</dt>
            <dd className="text-ui-fg-subtle">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

const ShippingInfoTab = () => {
  return (
    <div className="text-small-regular py-8">
      <div className="grid grid-cols-1 gap-y-8">
        <div className="flex items-start gap-x-2">
          <FastDelivery />
          <div>
            <span className="font-semibold text-kelana-ink">Pengiriman</span>
            <p className="max-w-sm text-ui-fg-subtle">
              Pesanan diproses setelah pembayaran diterima. Lama pengiriman
              mengikuti layanan kurir dan alamat tujuanmu.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-2">
          <Back />
          <div>
            <span className="font-semibold text-kelana-ink">
              Kendala pesanan
            </span>
            <p className="max-w-sm text-ui-fg-subtle">
              Kalau pesananmu rusak atau tidak sesuai, hubungi kami secepatnya
              dengan menyebutkan nomor pesananmu.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductTabs