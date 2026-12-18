"use client"

import { Badge, Heading, Input, Label, Text } from "@modules/common/components/ui"
import React from "react"

import { applyPromotions } from "@lib/data/cart"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import Trash from "@modules/common/icons/trash"
import ErrorMessage from "../error-message"
import { SubmitButton } from "../submit-button"

type DiscountCodeProps = {
  cart: HttpTypes.StoreCart
}

const DiscountCode: React.FC<DiscountCodeProps> = ({ cart }) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState("")
  const [availableVouchers, setAvailableVouchers] = React.useState<any[]>([])

  React.useEffect(() => {
    if (isOpen) {
      fetch("http://localhost:9000/store/vouchers")
        .then((res) => res.json())
        .then((data) => {
          if (data && data.vouchers) {
            setAvailableVouchers(data.vouchers)
          }
        })
        .catch((err) => console.error(err))
    }
  }, [isOpen])

  const { promotions = [] } = cart
  const removePromotionCode = async (code: string) => {
    setErrorMessage("")
    const validPromotions = promotions.filter(
      (promotion) => promotion.code !== code
    )

    try {
      const res = await applyPromotions(
        validPromotions.filter((p) => p.code !== undefined).map((p) => p.code!)
      )
      if (typeof res === "string" && res) {
        setErrorMessage(res)
      }
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : String(e))
    }
  }

  const addPromotionCode = async (codeStr: string) => {
    setErrorMessage("")
    const codes = promotions
      .filter((p) => p.code !== undefined)
      .map((p) => p.code!)
    if (!codes.includes(codeStr)) {
      codes.push(codeStr)
    }

    try {
      const res = await applyPromotions(codes)
      if (typeof res === "string" && res) {
        setErrorMessage(res)
      }
    } catch (e) {
      setErrorMessage(e instanceof Error ? e.message : String(e))
    }
  }

  const handleFormSubmit = async (formData: FormData) => {
    const code = formData.get("code")
    if (!code) {
      return
    }
    const input = document.getElementById("promotion-input") as HTMLInputElement
    await addPromotionCode(code.toString())
    if (input) {
      input.value = ""
    }
  }

  return (
    <div className="w-full bg-white flex flex-col">
      <div className="txt-medium">
        <form action={(a) => handleFormSubmit(a)} className="w-full mb-5">
          <Label className="flex gap-x-1 my-2 items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="txt-medium font-medium text-kelana-olive hover:text-kelana-olive-dark"
              data-testid="add-discount-button"
            >
              Tambah kode promo / Pilih voucher
            </button>
          </Label>

          {isOpen && (
            <>
              <div className="flex w-full gap-x-2 mb-3">
                <Input
                  className="size-full"
                  id="promotion-input"
                  name="code"
                  type="text"
                  autoFocus={false}
                  placeholder="Masukkan kode promo"
                  data-testid="discount-input"
                />
                <SubmitButton
                  variant="secondary"
                  data-testid="discount-apply-button"
                >
                  Terapkan
                </SubmitButton>
              </div>

              {availableVouchers.length > 0 && (
                <div className="mb-3 p-3 bg-ui-bg-subtle rounded-xl space-y-2">
                  <Text className="text-small font-semibold text-kelana-ink">Voucher Tersedia di Wallet-mu:</Text>
                  <div className="space-y-1.5">
                    {availableVouchers.map((v) => (
                      <div key={v.id} className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-ui-border-base">
                        <div>
                          <span className="font-mono font-bold text-xs text-kelana-olive">{v.code}</span>
                          <p className="text-xsmall text-ui-fg-subtle">{v.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => addPromotionCode(v.code)}
                          className="px-3 py-1 bg-kelana-olive text-white text-xs font-semibold rounded-md hover:bg-kelana-olive-dark"
                        >
                          Pakai
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <ErrorMessage
                error={errorMessage}
                data-testid="discount-error-message"
              />
            </>
          )}
        </form>

        {promotions.length > 0 && (
          <div className="w-full flex items-center">
            <div className="flex flex-col w-full">
              <Heading className="txt-medium mb-2">Promo diterapkan:</Heading>

              {promotions.map((promotion) => {
                return (
                  <div
                    key={promotion.id}
                    className="flex items-center justify-between w-full max-w-full mb-2"
                    data-testid="discount-row"
                  >
                    <Text className="flex gap-x-1 items-baseline txt-small-plus w-4/5 pr-1">
                      <span className="truncate" data-testid="discount-code">
                        <Badge
                          color={promotion.is_automatic ? "green" : "grey"}
                        >
                          {promotion.code}
                        </Badge>{" "}
                        (
                        {promotion.application_method?.value !== undefined &&
                          promotion.application_method.currency_code !==
                            undefined && (
                            <>
                              {promotion.application_method.type ===
                              "percentage"
                                ? `${promotion.application_method.value}%`
                                : convertToLocale({
                                    amount: +promotion.application_method.value,
                                    currency_code:
                                      promotion.application_method
                                        .currency_code,
                                  })}
                            </>
                          )}
                        )
                        {/* {promotion.is_automatic && (
                          <Tooltip content="This promotion is automatically applied">
                            <InformationCircleSolid className="inline text-zinc-400" />
                          </Tooltip>
                        )} */}
                      </span>
                    </Text>
                    {!promotion.is_automatic && (
                      <button
                        className="flex items-center"
                        onClick={() => {
                          if (!promotion.code) {
                            return
                          }

                          removePromotionCode(promotion.code)
                        }}
                        data-testid="remove-discount-button"
                      >
                        <Trash size={14} />
                        <span className="sr-only">
                          Hapus kode promo dari pesanan
                        </span>
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DiscountCode