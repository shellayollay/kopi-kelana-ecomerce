"use client"

import { ChevronDownMini } from "@medusajs/icons"
import clsx from "clsx"
import type { SearchClient } from "instantsearch.js"
import { useState } from "react"
import {
  Configure,
  InstantSearch,
  useCurrentRefinements,
  useRefinementList,
  useSortBy,
  useStats,
} from "react-instantsearch"

import { PRODUCT_INDEX_NAME, searchClient } from "@lib/search-client"
import {
  CATEGORY_ATTRIBUTE,
  LABELS_ATTRIBUTE,
  getSortOptions,
} from "@modules/store/components/store-refinements/attributes"
import StoreHits from "@modules/store/components/store-hits"
import StoreRefinements from "@modules/store/components/store-refinements"
import StoreSearchBox from "@modules/store/components/store-search-box"

const PRODUCT_LIMIT = 12

const SortSelect = ({ currencyCode }: { currencyCode: string }) => {
  const items = getSortOptions(currencyCode)
  const { currentRefinement, refine } = useSortBy({ items })

  return (
    <div className="relative shrink-0">
      <select
        value={currentRefinement}
        onChange={(event) => refine(event.target.value)}
        aria-label="Urutkan produk"
        className="h-12 w-full cursor-pointer appearance-none rounded-full border border-ui-border-base bg-white pl-5 pr-12 text-sm font-medium text-kelana-ink outline-none transition-colors hover:border-kelana-olive focus:border-kelana-olive"
        data-testid="sort-by-select"
      >
        {items.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
      <ChevronDownMini className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-ui-fg-muted" />
    </div>
  )
}

const FilterToggle = ({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) => {
  const { items } = useCurrentRefinements()
  const count = items.reduce(
    (total, item) => total + item.refinements.length,
    0
  )

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className={clsx(
        "flex h-12 shrink-0 items-center gap-x-2 rounded-full border px-5 text-sm font-medium transition-colors",
        {
          "border-kelana-olive bg-kelana-olive text-white": open,
          "border-ui-border-base bg-white text-kelana-ink hover:border-kelana-olive":
            !open,
        }
      )}
      data-testid="filter-toggle"
    >
      Filter
      {count > 0 && (
        <span
          className={clsx(
            "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold",
            {
              "bg-white text-kelana-olive": open,
              "bg-kelana-olive text-white": !open,
            }
          )}
        >
          {count}
        </span>
      )}
      <ChevronDownMini
        className={clsx("transition-transform duration-150", {
          "rotate-180": open,
        })}
      />
    </button>
  )
}

const CategoryChips = () => {
  const { items, refine } = useRefinementList({
    attribute: CATEGORY_ATTRIBUTE,
    limit: 20,
    sortBy: ["count:desc", "name:asc"],
  })

  if (!items.length) {
    return null
  }

  return (
    <div className="mb-6 flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          onClick={() => refine(item.value)}
          aria-pressed={item.isRefined}
          className={clsx(
            "h-10 rounded-full border px-5 text-sm font-medium transition-colors duration-150",
            {
              "border-kelana-olive bg-kelana-olive text-white": item.isRefined,
              "border-ui-border-base text-ui-fg-subtle hover:border-kelana-olive hover:text-kelana-ink":
                !item.isRefined,
            }
          )}
          data-testid="category-chip"
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

const TitleBar = () => {
  const { nbHits } = useStats()

  return (
    <div className="mb-8 flex items-end justify-between gap-4 border-b border-ui-border-base pb-5">
      <div>
        <h1
          className="text-3xl font-bold text-kelana-ink small:text-4xl"
          data-testid="store-page-title"
        >
          Semua Produk
        </h1>
        <p className="mt-2 text-sm text-ui-fg-subtle small:text-base">
          Pilih biji kopi favoritmu, dari berbagai daerah di Nusantara.
        </p>
      </div>
      <span className="shrink-0 text-sm text-ui-fg-subtle">
        {nbHits} produk
      </span>
    </div>
  )
}

const StoreTemplate = ({
  currencyCode,
  searchParams,
}: {
  currencyCode: string
  searchParams?: { [key: string]: string | string[] | undefined }
}) => {
  const [filtersOpen, setFiltersOpen] = useState(false)

  const initialUiState = {
    [PRODUCT_INDEX_NAME]: {
      query: typeof searchParams?.q === "string" ? searchParams.q : undefined,
      refinementList: {
        ...(searchParams?.category
          ? {
              [CATEGORY_ATTRIBUTE]: Array.isArray(searchParams.category)
                ? searchParams.category
                : [searchParams.category],
            }
          : {}),
        ...(searchParams?.labels
          ? {
              [LABELS_ATTRIBUTE]: Array.isArray(searchParams.labels)
                ? searchParams.labels
                : [searchParams.labels],
            }
          : {}),
      },
      ...(searchParams?.sortBy
        ? { sortBy: searchParams.sortBy as string }
        : {}),
    },
  }

  return (
    <div className="py-8 content-container" data-testid="category-container">
      <InstantSearch
        indexName={PRODUCT_INDEX_NAME}
        searchClient={searchClient as unknown as SearchClient}
        routing
        initialUiState={initialUiState}
        future={{ preserveSharedStateOnUnmount: true }}
      >
        <Configure hitsPerPage={PRODUCT_LIMIT} />
        <TitleBar />

        <div className="mb-4 flex flex-col gap-3 small:flex-row small:items-center">
          <div className="min-w-0 flex-1">
            <StoreSearchBox />
          </div>
          <div className="flex gap-3">
            <FilterToggle
              open={filtersOpen}
              onToggle={() => setFiltersOpen((value) => !value)}
            />
            <SortSelect currencyCode={currencyCode} />
          </div>
        </div>

        <CategoryChips />

                <div
          aria-hidden={!filtersOpen}
          className={clsx(
            "grid transition-[grid-template-rows,opacity,visibility,margin] duration-300 ease-out",
            {
              "visible mb-8 grid-rows-[1fr] opacity-100": filtersOpen,
              "invisible mb-0 grid-rows-[0fr] opacity-0": !filtersOpen,
            }
          )}
        >
          <div className="overflow-hidden">
            <div className="rounded-3xl border border-ui-border-base bg-white px-6 small:px-8">
              <StoreRefinements currencyCode={currencyCode} />
            </div>
          </div>
        </div>

        <StoreHits hitsPerPage={PRODUCT_LIMIT} currencyCode={currencyCode} />
      </InstantSearch>
    </div>
  )
}

export default StoreTemplate