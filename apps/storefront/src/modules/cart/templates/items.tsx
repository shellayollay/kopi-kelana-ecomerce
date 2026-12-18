import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"
import { Table } from "@modules/common/components/ui"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
  selectedItemIds?: Set<string>
  toggleItem?: (id: string) => void
  toggleSelectAll?: (checked: boolean) => void
  isAllSelected?: boolean
}

const ItemsTemplate = ({
  cart,
  selectedItemIds,
  toggleItem,
  toggleSelectAll,
  isAllSelected,
}: ItemsTemplateProps) => {
  const items = cart?.items
  const totalItems = items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0

  return (
    <div>
      <div className="pb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-900">
          {items ? `${totalItems} item di keranjangmu` : "Keranjangmu"}
        </h2>
      </div>
      <Table>
        <Table.Header className="border-t-0">
          <Table.Row className="text-stone-500 txt-medium-plus">
            <Table.HeaderCell className="!pl-0 flex items-center gap-x-2 w-16 py-3">
              <input
                type="checkbox"
                checked={!!isAllSelected}
                onChange={(e) => toggleSelectAll?.(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300 text-amber-900 focus:ring-amber-900 cursor-pointer"
                aria-label="Pilih Semua"
                data-testid="select-all-checkbox"
              />
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-900">Semua</span>
            </Table.HeaderCell>
            <Table.HeaderCell className="!pl-0 text-stone-700">Produk</Table.HeaderCell>
            <Table.HeaderCell></Table.HeaderCell>
            <Table.HeaderCell className="text-stone-700">Jumlah & Aksi</Table.HeaderCell>
            <Table.HeaderCell className="hidden small:table-cell text-stone-700">
              Harga
            </Table.HeaderCell>
            <Table.HeaderCell className="!pr-0 text-right text-stone-700">
              Total
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {items
            ? [...items]
                .sort((a, b) => {
                  return (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
                })
                .map((item) => {
                  return (
                    <Item
                      key={item.id}
                      item={item}
                      currencyCode={cart?.currency_code}
                      isSelected={selectedItemIds?.has(item.id)}
                      onToggle={() => toggleItem?.(item.id)}
                    />
                  )
                })
            : repeat(5).map((i) => {
                return <SkeletonLineItem key={i} />
              })}
        </Table.Body>
      </Table>
    </div>
  )
}

export default ItemsTemplate