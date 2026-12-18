import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"
import { Table } from "@modules/common/components/ui"

import Item from "@modules/order/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsProps = {
  order: HttpTypes.StoreOrder
  isCompletedOrder?: boolean
  onReviewClick?: (item: HttpTypes.StoreOrderLineItem) => void
  reviewedProductIds?: Record<string, boolean | { rating: number; comment: string }>
}

const Items = ({ order, isCompletedOrder, onReviewClick, reviewedProductIds = {} }: ItemsProps) => {
  const items = order.items

  if (!items?.length) {
    return (
      <Table>
        <Table.Body data-testid="products-table">
          {repeat(5).map((i) => {
            return <SkeletonLineItem key={i} />
          })}
        </Table.Body>
      </Table>
    )
  }

  return (
    <ul
      className="flex flex-col divide-y divide-ui-border-base"
      data-testid="products-table"
    >
      {[...items]
        .sort((a, b) => {
          return (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
        })
        .map((item) => {
          const variant = item.variant as Record<string, unknown> | undefined
          const product = item.product as Record<string, unknown> | undefined
          const productId = item.product_id || (variant?.product_id as string) || (product?.id as string)
          const isReviewed = productId ? reviewedProductIds[productId] : false
          return (
            <Item
              key={item.id}
              item={{ ...item, order_id: order.id } as HttpTypes.StoreOrderLineItem & { order_id?: string }}
              currencyCode={order.currency_code}
              isCompletedOrder={isCompletedOrder}
              onReviewClick={onReviewClick}
              isReviewed={isReviewed}
            />
          )
        })}
    </ul>
  )
}

export default Items
