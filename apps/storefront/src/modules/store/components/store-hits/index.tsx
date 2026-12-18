"use client"

import type { Hit } from "instantsearch.js"
import { useEffect, useRef } from "react"
import { useHits, useInstantSearch } from "react-instantsearch"

import useSearchSettled from "@lib/hooks/use-search-settled"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text } from "@modules/common/components/ui"
import Thumbnail from "@modules/products/components/thumbnail"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import SearchPagination from "./pagination"
import HitPrice, { HitPricing } from "./price"

type ProductHit = Hit<
  {
    title: string | null
    handle: string | null
    thumbnail: string | null
  } & HitPricing
>

type StoreHitsProps = {
  hitsPerPage: number
  currencyCode: string
}

const StoreHits = ({ hitsPerPage, currencyCode }: StoreHitsProps) => {
  const { items } = useHits<ProductHit>()
  const { status, error, indexUiState } = useInstantSearch()
  const { isSearching, hasNoResultsYet } = useSearchSettled()

  const { page, ...refinements } = indexUiState
  const currentPage = page ?? 1
  const refinementKey = JSON.stringify(refinements)

  const settled = useRef({ page: currentPage, refinementKey })

  useEffect(() => {
    if (!isSearching) {
      settled.current = { page: currentPage, refinementKey }
    }
  }, [isSearching, currentPage, refinementKey])

  const isPagingOnly =
    refinementKey === settled.current.refinementKey &&
    currentPage !== settled.current.page

  const showSkeleton = hasNoResultsYet || (isSearching && isPagingOnly)

  if (status === "error") {
    return (
      <Text
        className="py-16 text-center text-ui-fg-error"
        data-testid="products-error"
      >
        Gagal memuat produk
        {error?.message ? `: ${error.message}` : "."}
      </Text>
    )
  }

  return (
    <>
      <style>{`
        @keyframes kelana-card-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-kelana-card] { animation: none !important; }
        }
      `}</style>

      {showSkeleton ? (
        <SkeletonProductGrid numberOfProducts={hitsPerPage} />
      ) : !items.length ? (
        <Text
          className="py-16 text-center text-ui-fg-subtle"
          data-testid="no-products"
        >
          Tidak ada produk yang cocok dengan filter ini.
        </Text>
      ) : (
        <ul
          className="grid grid-cols-2 w-full small:grid-cols-3 medium:grid-cols-4 gap-x-6 gap-y-10"
          data-testid="products-list"
        >
          {items.map((hit, index) =>
            hit.handle ? (
              <li
                key={hit.objectID}
                data-kelana-card
                style={{
                  animation: "kelana-card-in 500ms cubic-bezier(.2,.8,.2,1) both",
                  animationDelay: `${Math.min(index, 8) * 60}ms`,
                }}
              >
                <LocalizedClientLink
                  href={`/products/${hit.handle}`}
                  className="group block"
                >
                  <div
                    data-testid="product-wrapper"
                    className="transition-transform duration-300 ease-out group-hover:-translate-y-1.5"
                  >
                    <div className="relative">
                      <Thumbnail thumbnail={hit.thumbnail} size="full" />
                      <span className="pointer-events-none absolute inset-x-4 bottom-4 translate-y-3 rounded-full bg-kelana-ink px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-widest text-kelana-ivory opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
                        Lihat Produk
                      </span>
                    </div>
                    <div className="flex txt-compact-medium mt-4 justify-between gap-x-3">
                      <Text
                        className="font-medium text-kelana-ink transition-colors group-hover:text-kelana-olive"
                        data-testid="product-title"
                      >
                        {hit.title}
                      </Text>
                      <HitPrice hit={hit} currencyCode={currencyCode} />
                    </div>
                  </div>
                </LocalizedClientLink>
              </li>
            ) : null
          )}
        </ul>
      )}
      <SearchPagination />
    </>
  )
}

export default StoreHits