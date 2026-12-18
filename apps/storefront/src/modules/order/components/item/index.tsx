import { HttpTypes } from "@medusajs/types"
import { Text } from "@modules/common/components/ui"

import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import Thumbnail from "@modules/products/components/thumbnail"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  currencyCode: string
  isCompletedOrder?: boolean
  onReviewClick?: (item: HttpTypes.StoreOrderLineItem) => void
  isReviewed?: boolean | { rating: number; comment: string }
}

const Item = ({ item, currencyCode, isCompletedOrder, onReviewClick, isReviewed }: ItemProps) => {
  const isReviewedBool = typeof isReviewed === "object" ? true : !!isReviewed
  const reviewDetails = typeof isReviewed === "object" ? isReviewed : null

  return (
    <li className="flex flex-col small:flex-row items-start small:items-center gap-x-4 py-5" data-testid="product-row">
      <div className="flex items-center gap-x-4 w-full small:w-auto">
        <div className="w-16 shrink-0">
          <Thumbnail thumbnail={item.thumbnail} size="square" />
        </div>

        <div className="min-w-0 flex-1 small:w-72">
          <Text
            className="txt-medium-plus text-ui-fg-base"
            data-testid="product-name"
          >
            {item.product_title}
          </Text>
          <LineItemOptions variant={item.variant} data-testid="product-variant" />
          <Text className="mt-1 text-small-regular text-ui-fg-subtle">
            Jumlah: <span data-testid="product-quantity">{item.quantity}</span>
          </Text>
        </div>
      </div>

      <div className="flex-1 w-full my-2 small:my-0">
        {isCompletedOrder && (
          isReviewedBool ? (
            <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-200 text-emerald-900 space-y-1" data-testid="reviewed-badge">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 font-bold text-xs text-emerald-800">
                  <span>✓</span> Sudah Diulas
                </span>
                {reviewDetails && (
                  <span className="text-amber-500 font-bold text-xs">
                    {"★".repeat(reviewDetails.rating)} ({reviewDetails.rating}/5)
                  </span>
                )}
              </div>
              {reviewDetails?.comment && (
                <p className="text-xs text-emerald-800/90 italic">
                  &ldquo;{reviewDetails.comment}&rdquo;
                </p>
              )}
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
              <span className="text-xs text-ui-fg-subtle font-medium">Beri ulasan produk ini:</span>
              <button
                type="button"
                onClick={() => onReviewClick?.(item as HttpTypes.StoreOrderLineItem)}
                className="inline-flex items-center rounded-full bg-kelana-olive px-4 py-1.5 text-xs font-semibold text-white hover:bg-kelana-olive-dark transition-colors cursor-pointer shadow-sm"
                data-testid="give-review-button"
              >
                ★ Berikan Ulasan & Rating
              </button>
            </div>
          )
        )}
      </div>

      <div className="shrink-0 ml-auto pt-2 small:pt-0">
        <LineItemPrice
          item={item}
          style="tight"
          currencyCode={currencyCode}
        />
      </div>
    </li>
  )
}

export default Item
