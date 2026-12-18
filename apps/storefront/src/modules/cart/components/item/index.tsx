"use client"

import { Table, Text, clx } from "@modules/common/components/ui"
import { updateLineItem } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"
import { useEffect, useState } from "react"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  currencyCode: string
  isSelected?: boolean
  onToggle?: () => void
}

const MAX_QUANTITY = 99

const friendlyError = (message: string) => {
  if (message.toLowerCase().includes("inventory")) {
    return "Stok tidak mencukupi untuk jumlah itu. Coba jumlah yang lebih kecil."
  }
  return message
}

const Item = ({ item, type = "full", currencyCode, isSelected, onToggle }: ItemProps) => {
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [qtyInput, setQtyInput] = useState(String(item.quantity))

  useEffect(() => {
    setQtyInput(String(item.quantity))
  }, [item.quantity])

  const changeQuantity = async (quantity: number) => {
    setError(null)
    setUpdating(true)

    await updateLineItem({
      lineId: item.id,
      quantity,
    })
      .catch((err) => {
        setError(friendlyError(err.message))
        setQtyInput(String(item.quantity))
      })
      .finally(() => {
        setUpdating(false)
      })
  }

  const commitQuantity = (raw: string) => {
    const parsed = parseInt(raw, 10)

    if (Number.isNaN(parsed) || parsed < 1) {
      setQtyInput(String(item.quantity))
      return
    }

    const next = Math.min(parsed, MAX_QUANTITY)
    setQtyInput(String(next))

    if (next !== item.quantity) {
      changeQuantity(next)
    }
  }

  const stepButton =
    "flex h-10 w-9 items-center justify-center rounded-xl border border-stone-200 text-lg leading-none text-stone-900 transition-colors hover:border-amber-900 hover:text-amber-900 bg-white shadow-sm disabled:cursor-not-allowed disabled:opacity-40"

  return (
    <Table.Row className="w-full hover:!bg-transparent" data-testid="product-row">
      {type === "full" && (
        <Table.Cell className="!pl-0 p-4 w-12 align-middle">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggle}
            className="h-4 w-4 rounded border-stone-300 text-amber-900 focus:ring-amber-900 cursor-pointer"
            aria-label={`Pilih ${item.product_title}`}
            data-testid="product-select-checkbox"
          />
        </Table.Cell>
      )}
      <Table.Cell className={clx("p-4 w-24", { "!pl-0": type !== "full" })}>
        <LocalizedClientLink
          href={`/products/${item.product_handle}`}
          className={clx("flex", {
            "w-16": type === "preview",
            "small:w-24 w-12": type === "full",
          })}
        >
          <div className="rounded-2xl overflow-hidden border border-stone-200 bg-stone-100 shadow-sm">
            <Thumbnail
              thumbnail={item.thumbnail}
              images={item.variant?.product?.images}
              size="square"
            />
          </div>
        </LocalizedClientLink>
      </Table.Cell>

      <Table.Cell className="text-left">
        <Text
          className="txt-medium-plus font-semibold text-stone-900"
          data-testid="product-title"
        >
          {item.product_title}
        </Text>
        <LineItemOptions variant={item.variant} data-testid="product-variant" />
      </Table.Cell>

      {type === "full" && (
        <Table.Cell>
          <div className="flex items-center gap-2">
            <DeleteButton id={item.id} data-testid="product-delete-button" />
            <button
              type="button"
              className={stepButton}
              aria-label="Kurangi jumlah"
              disabled={updating || item.quantity <= 1}
              onClick={() => commitQuantity(String(item.quantity - 1))}
            >
              −
            </button>
            <input
              type="text"
              inputMode="numeric"
              value={qtyInput}
              disabled={updating}
              aria-label="Jumlah"
              onChange={(event) =>
                setQtyInput(event.target.value.replace(/\D/g, ""))
              }
              onBlur={() => commitQuantity(qtyInput)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.currentTarget.blur()
                }
              }}
              className="h-10 w-12 rounded-xl border border-stone-200 bg-white text-center text-sm font-semibold text-stone-900 outline-none transition-colors focus:border-amber-900 disabled:opacity-60 shadow-sm"
              data-testid="product-select-button"
            />
            <button
              type="button"
              className={stepButton}
              aria-label="Tambah jumlah"
              disabled={updating || item.quantity >= MAX_QUANTITY}
              onClick={() => commitQuantity(String(item.quantity + 1))}
            >
              +
            </button>
          </div>
          <ErrorMessage error={error} data-testid="product-error-message" />
        </Table.Cell>
      )}

      {type === "full" && (
        <Table.Cell className="hidden small:table-cell">
          <LineItemUnitPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </Table.Cell>
      )}

      <Table.Cell className="!pr-0">
        <span
          className={clx("!pr-0", {
            "flex flex-col items-end h-full justify-center": type === "preview",
          })}
        >
          {type === "preview" && (
            <span className="flex gap-x-1 ">
              <Text className="text-ui-fg-muted">{item.quantity}x </Text>
              <LineItemUnitPrice
                item={item}
                style="tight"
                currencyCode={currencyCode}
              />
            </span>
          )}
          <LineItemPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </span>
      </Table.Cell>
    </Table.Row>
  )
}

export default Item