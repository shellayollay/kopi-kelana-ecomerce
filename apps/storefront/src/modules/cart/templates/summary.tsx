"use client"

import { Heading } from "@modules/common/components/ui"

import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import DiscountCode from "@modules/checkout/components/discount-code"
import { HttpTypes } from "@medusajs/types"

type SummaryProps = {
  cart: HttpTypes.StoreCart
  onCheckout?: (step: string) => void
}

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if (cart?.shipping_methods?.length === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

const Summary = ({ cart, onCheckout }: SummaryProps) => {
  const step = getCheckoutStep(cart)

  return (
    <div className="flex flex-col gap-y-4">
      <Heading
        level="h2"
        className="text-2xl font-bold text-stone-900"
      >
        Ringkasan Belanja
      </Heading>
      <DiscountCode cart={cart} />
      <Divider />
      <CartTotals totals={cart} />
      <button
        type="button"
        onClick={() => onCheckout?.(step)}
        className="flex h-12 w-full items-center justify-center rounded-xl bg-amber-900 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-950 mt-2"
        data-testid="checkout-button"
      >
        Lanjut ke Checkout
      </button>
    </div>
  )
}

export default Summary