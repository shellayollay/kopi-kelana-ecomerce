"use client"

import { Heading, Text, clx } from "@modules/common/components/ui"

import PaymentButton from "../payment-button"
import { useSearchParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

const Review = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const searchParams = useSearchParams()

  const isOpen = searchParams.get("step") === "review"

  const paidByGiftcard = !!(
    (cart as unknown as Record<string, unknown>)?.gift_cards && ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])?.length > 0 && cart?.total === 0
  )

  const previousStepsCompleted =
    cart.shipping_address &&
    (cart.shipping_methods?.length ?? 0) > 0 &&
    (cart.payment_collection ||
      cart.payment_collection?.payment_sessions?.some(
        (s: any) =>
          s.provider_id?.startsWith("pp_xendit") &&
          (s.status === "pending" || s.status === "authorized")
      ) ||
      paidByGiftcard)

  return (
    <div className="bg-white">
      <div className="flex flex-row items-center justify-between mb-6">
        <Heading
          level="h2"
          className={clx(
            "flex flex-row text-2xl font-bold gap-x-2 items-baseline text-stone-900",
            {
              "opacity-50 pointer-events-none select-none": !isOpen,
            }
          )}
        >
          Review & Konfirmasi Pesanan
        </Heading>
      </div>
      {isOpen && previousStepsCompleted && (
        <div className="flex items-start gap-x-1 w-full mb-6 p-4 rounded-xl bg-stone-50 border border-stone-100 text-stone-600 text-sm">
          <div className="w-full">
            <p className="font-medium">
              Dengan mengklik tombol Buat Pesanan, Anda mengonfirmasi bahwa Anda telah membaca, memahami, dan menyetujui Ketentuan Layanan, Ketentuan Penjualan, dan Kebijakan Pengembalian Kopi Kelana.
            </p>
          </div>
        </div>
      )}
      {isOpen && (
        <PaymentButton cart={cart} data-testid="submit-order-button" />
      )}
    </div>
  )
}

export default Review
