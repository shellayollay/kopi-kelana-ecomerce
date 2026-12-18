"use client"

import { addToCart, retrieveCart, deleteLineItem } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import { HttpTypes } from "@medusajs/types"
import Divider from "@modules/common/components/divider"
import KelanaMascot from "@modules/common/components/kelana-mascot"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import { isEqual } from "lodash"
import { useParams, usePathname, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import ProductPrice from "../product-price"
import MobileActions from "./mobile-actions"
import { useRouter } from "next/navigation"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt) => {
    if (varopt.option_id) acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

const friendlyError = (message: string) => {
  if (message.toLowerCase().includes("inventory")) {
    return "Stok tidak mencukupi untuk produk ini. Coba varian lain atau kurangi jumlahnya."
  }
  return "Gagal menambahkan ke keranjang. Coba lagi sebentar."
}

const CELEBRATION_MS = 2200

export default function ProductActions({
  product,
  disabled,
}: ProductActionsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [options, setOptions] = useState<Record<string, string | undefined>>({})
  const [isAdding, setIsAdding] = useState(false)
  const [isBuyingNow, setIsBuyingNow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [celebration, setCelebration] = useState<number | null>(null)
  const celebrationTimer = useRef<number | undefined>(undefined)
  const countryCode = useParams().countryCode as string

  useEffect(() => {
    return () => window.clearTimeout(celebrationTimer.current)
  }, [])

  // If there is only 1 variant, preselect the options
  useEffect(() => {
    if (product.variants?.length === 1) {
      const variantOptions = optionsAsKeymap(product.variants[0].options)
      setOptions(variantOptions ?? {})
    }
  }, [product.variants])

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  // update the options when a variant is selected
  const setOptionValue = (optionId: string, value: string) => {
    setError(null)
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  //check if the selected options produce a valid variant
  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    const value = isValidVariant ? selectedVariant?.id : null

    if (params.get("v_id") === value) {
      return
    }

    if (value) {
      params.set("v_id", value)
    } else {
      params.delete("v_id")
    }

    router.replace(pathname + "?" + params.toString())
  }, [selectedVariant, isValidVariant])

  // check if the selected variant is in stock
  const inStock = useMemo(() => {
    // If we don't manage inventory, we can always add to cart
    if (selectedVariant && !selectedVariant.manage_inventory) {
      return true
    }

    // If we allow back orders on the variant, we can add to cart
    if (selectedVariant?.allow_backorder) {
      return true
    }

    // If there is inventory available, we can add to cart
    if (
      selectedVariant?.manage_inventory &&
      (selectedVariant?.inventory_quantity || 0) > 0
    ) {
      return true
    }

    // Otherwise, we can't add to cart
    return false
  }, [selectedVariant])

  const actionsRef = useRef<HTMLDivElement>(null)

  const inView = useIntersection(actionsRef, "0px")

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return null

    setError(null)
    setIsAdding(true)

    try {
      await addToCart({
        variantId: selectedVariant.id,
        quantity: 1,
        countryCode,
      })

      // Berhasil: tampilkan maskot loncat sebentar.
      window.clearTimeout(celebrationTimer.current)
      setCelebration(Date.now())
      celebrationTimer.current = window.setTimeout(
        () => setCelebration(null),
        CELEBRATION_MS
      )
    } catch (err) {
      setError(friendlyError(err instanceof Error ? err.message : ""))
    } finally {
      setIsAdding(false)
    }
  }

  const handleBuyNow = async () => {
    if (!selectedVariant?.id) return null

    setError(null)
    setIsBuyingNow(true)

    try {
      const currentCart = await retrieveCart()
      if (currentCart?.items && currentCart.items.length > 0) {
        localStorage.setItem("kelana_saved_cart_items", JSON.stringify(currentCart.items))
        for (const item of currentCart.items) {
          await deleteLineItem(item.id).catch(() => {})
        }
      }

      await addToCart({
        variantId: selectedVariant.id,
        quantity: 1,
        countryCode,
      })

      router.push(`/${countryCode || "id"}/checkout`)
    } catch (err) {
      setError(friendlyError(err instanceof Error ? err.message : ""))
      setIsBuyingNow(false)
    }
  }

  return (
    <>
      <style>{`
        @keyframes kelana-hop {
          0% { opacity: 0; transform: translateY(28px) scale(0.6); }
          18% { opacity: 1; transform: translateY(-18px) scale(1.05); }
          34% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-12px); }
          66% { transform: translateY(0); }
          85% { opacity: 1; }
          100% { opacity: 0; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-kelana-hop] { animation: none !important; }
        }
      `}</style>

      <div className="flex flex-col gap-y-4" ref={actionsRef}>
        <div>
          {(product.variants?.length ?? 0) > 1 && (
            <div className="flex flex-col gap-y-6">
              {(product.options || []).map((option) => {
                return (
                  <div key={option.id}>
                    <OptionSelect
                      option={option}
                      current={options[option.id]}
                      updateOption={setOptionValue}
                      title={option.title ?? ""}
                      data-testid="product-options"
                      disabled={!!disabled || isAdding}
                    />
                  </div>
                )
              })}
              <Divider />
            </div>
          )}
        </div>

        <ProductPrice product={product} variant={selectedVariant} />

        <div className="relative">
          {celebration !== null && (
            <div
              key={celebration}
              aria-hidden
              data-kelana-hop
              className="pointer-events-none absolute -top-[4.5rem] right-6 z-10 flex items-end gap-x-2"
              style={{ animation: "kelana-hop 1.8s ease-out both" }}
            >
              <span className="mb-7 whitespace-nowrap rounded-2xl bg-white px-3 py-1.5 text-xs font-semibold text-kelana-ink shadow-md ring-1 ring-ui-border-base">
                Yay! Masuk keranjang
              </span>
              <KelanaMascot size={64} />
            </div>
          )}

          <div className="grid grid-cols-1 small:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={
                !inStock ||
                !selectedVariant ||
                !!disabled ||
                isAdding ||
                isBuyingNow ||
                !isValidVariant
              }
              className="flex h-12 w-full items-center justify-center rounded-xl bg-amber-900 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-950 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
              data-testid="add-product-button"
            >
              {isAdding
                ? "Menambahkan..."
                : celebration !== null
                ? "Ditambahkan ✓"
                : !selectedVariant
                ? "Pilih varian"
                : !inStock || !isValidVariant
                ? "Stok habis"
                : "Tambah ke keranjang"}
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={
                !inStock ||
                !selectedVariant ||
                !!disabled ||
                isAdding ||
                isBuyingNow ||
                !isValidVariant
              }
              className="flex h-12 w-full items-center justify-center rounded-xl border border-amber-900 bg-white text-sm font-semibold text-amber-900 shadow-sm transition-colors hover:bg-amber-50 disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-stone-100 disabled:text-stone-400"
              data-testid="buy-now-button"
            >
              {isBuyingNow ? "Memproses..." : "Beli Langsung"}
            </button>
          </div>
        </div>

        <span role="status" className="sr-only">
          {celebration !== null ? "Ditambahkan ke keranjang" : ""}
        </span>

        {error && (
          <p
            role="alert"
            className="text-small-regular text-ui-fg-error"
            data-testid="add-product-error"
          >
            {error}
          </p>
        )}

        <MobileActions
          product={product}
          variant={selectedVariant}
          options={options}
          updateOptions={setOptionValue}
          inStock={inStock}
          handleAddToCart={handleAddToCart}
          handleBuyNow={handleBuyNow}
          isAdding={isAdding}
          isBuyingNow={isBuyingNow}
          show={!inView}
          optionsDisabled={!!disabled || isAdding || isBuyingNow}
        />
      </div>
    </>
  )
}