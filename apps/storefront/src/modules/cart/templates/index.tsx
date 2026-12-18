"use client"

import ItemsTemplate from "./items"
import Summary from "./summary"
import SignInPrompt from "../components/sign-in-prompt"
import Divider from "@modules/common/components/divider"
import KelanaMascot from "@modules/common/components/kelana-mascot"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { useEffect, useState, useMemo } from "react"
import { deleteLineItem, addToCart } from "@lib/data/cart"
import { useParams, useRouter } from "next/navigation"

// Bayangan lembut, kartu elegan rounded-2xl.
const card =
  "rounded-2xl border border-stone-200 bg-white p-6 shadow-sm small:p-8"

const CartTemplate = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const router = useRouter()
  const params = useParams()
  const countryCode = (params?.countryCode as string) || "id"

  const items = cart?.items || []
  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(() => new Set(items.map((i) => i.id)))

  // Automatically restore saved items from localStorage on mount (e.g. returning to /cart or after order completion)
  useEffect(() => {
    const restoreSavedItems = async () => {
      try {
        const saved = localStorage.getItem("kelana_saved_cart_items")
        if (saved) {
          const parsedItems = JSON.parse(saved)
          if (Array.isArray(parsedItems) && parsedItems.length > 0) {
            localStorage.removeItem("kelana_saved_cart_items")
            for (const item of parsedItems) {
              const variantId = item.variant_id || item.variant?.id
              const qty = item.quantity || 1
              if (variantId) {
                await addToCart({ variantId, quantity: qty, countryCode }).catch(() => {})
              }
            }
            router.refresh()
          }
        }
      } catch (e) {
        console.error("Failed to restore saved cart items", e)
      }
    }
    restoreSavedItems()
  }, [])

  const itemsKey = (cart?.items ?? []).map((item) => item.id).join(",")

  // Keep selectedItemIds synchronized when cart items change
  useEffect(() => {
    setSelectedItemIds((prev) => {
      let changed = false
      const next = new Set(prev)
      items.forEach((item) => {
        if (!next.has(item.id)) {
          next.add(item.id)
          changed = true
        }
      })
      const currentIds = new Set(items.map((i) => i.id))
      next.forEach((id) => {
        if (!currentIds.has(id)) {
          next.delete(id)
          changed = true
        }
      })
      return changed ? next : prev
    })
  }, [itemsKey])

  const toggleItem = (id: string) => {
    setSelectedItemIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItemIds(new Set(items.map((i) => i.id)))
    } else {
      setSelectedItemIds(new Set())
    }
  }

  const isAllSelected = items.length > 0 && items.every((i) => selectedItemIds.has(i.id))

  // Calculate adjusted totals for summary based on checked items
  const adjustedCart = useMemo(() => {
    if (!cart) return null
    const checkedItems = items.filter((i) => selectedItemIds.has(i.id))
    const checkedSubtotal = checkedItems.reduce(
      (sum, item) => sum + (item.subtotal || (item.unit_price * item.quantity) || 0),
      0
    )
    const rawSubtotal = cart.item_total ?? cart.subtotal ?? 1
    const ratio = rawSubtotal > 0 ? checkedSubtotal / rawSubtotal : checkedItems.length > 0 ? 1 : 0

    return {
      ...cart,
      item_subtotal: checkedSubtotal,
      subtotal: checkedSubtotal,
      tax_total: (cart.tax_total ?? 0) * ratio,
      discount_total: (cart.discount_total ?? 0) * ratio,
      total:
        checkedSubtotal +
        (cart.shipping_total ?? 0) +
        (cart.tax_total ?? 0) * ratio -
        (cart.discount_total ?? 0) * ratio,
    }
  }, [cart, selectedItemIds, items])

  const handleCheckoutClick = async (step: string) => {
    try {
      const uncheckedItems = items.filter((i) => !selectedItemIds.has(i.id))
      if (uncheckedItems.length > 0) {
        localStorage.setItem("kelana_saved_cart_items", JSON.stringify(uncheckedItems))
        for (const item of uncheckedItems) {
          await deleteLineItem(item.id).catch(() => {})
        }
      }
      router.push(`/${countryCode}/checkout?step=${step}`)
    } catch (e) {
      console.error("Error during checkout preparation", e)
      router.push(`/${countryCode}/checkout?step=${step}`)
    }
  }

  const hasItems = !!items.length

  return (
    <div className="py-8 small:py-12">
      <div className="content-container" data-testid="cart-container">
        {hasItems ? (
          <>
            <div className="mb-8 flex items-center gap-x-4">
              <KelanaMascot size={64} animated />
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-800">
                  Keranjang
                </span>
                <h1 className="text-3xl font-bold tracking-tight text-stone-900 small:text-4xl">
                  Mau seduh apa hari ini?
                </h1>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 small:grid-cols-[1fr_380px] small:items-start small:gap-8">
              <div className={`flex flex-col gap-y-6 ${card}`}>
                {!customer && (
                  <>
                    <SignInPrompt />
                    <Divider />
                  </>
                )}
                <ItemsTemplate
                  cart={cart!}
                  selectedItemIds={selectedItemIds}
                  toggleItem={toggleItem}
                  toggleSelectAll={toggleSelectAll}
                  isAllSelected={isAllSelected}
                />
              </div>
              <div className="relative">
                <div className="flex flex-col gap-y-8 small:sticky small:top-24">
                  {adjustedCart && adjustedCart.region && (
                    <div className={card}>
                      <Summary cart={adjustedCart} onCheckout={handleCheckoutClick} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div
            className="mx-auto flex max-w-xl flex-col items-center gap-y-5 rounded-2xl border border-dashed border-stone-200 bg-white px-8 py-16 text-center shadow-sm"
            data-testid="empty-cart-message"
          >
            <KelanaMascot size={120} animated />
            <h1 className="text-3xl font-bold text-stone-900">
              Keranjangmu masih kosong
            </h1>
            <p className="max-w-sm text-stone-600">
              Yuk pilih biji kopi favoritmu dulu, nanti kami simpan di sini.
            </p>
            <LocalizedClientLink
              href="/store"
              className="flex h-12 items-center justify-center rounded-xl bg-amber-900 px-8 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-950"
            >
              Jelajahi kopi
            </LocalizedClientLink>
          </div>
        )}
      </div>
    </div>
  )
}

export default CartTemplate