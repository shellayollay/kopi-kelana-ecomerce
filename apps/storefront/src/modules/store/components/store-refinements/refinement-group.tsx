"use client"

import clsx from "clsx"
import { useRefinementList } from "react-instantsearch"

type RefinementGroupProps = {
  attribute: string
  title: string
}

const RefinementGroup = ({ attribute, title }: RefinementGroupProps) => {
  const { items, refine } = useRefinementList({
    attribute,
    limit: 20,
    sortBy: ["count:desc", "name:asc"],
  })

  if (!items.length) {
    return null
  }

  return (
    <div className="flex flex-col gap-3 py-4 small:flex-row small:items-start small:gap-6">
      <span className="shrink-0 text-xs font-semibold uppercase tracking-widest text-kelana-ink small:w-24 small:pt-2.5">
        {title}
      </span>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => refine(item.value)}
            aria-pressed={item.isRefined}
            className={clsx(
              "border text-small-regular h-9 rounded-full px-4 flex items-center gap-x-1.5 transition-colors duration-150",
              {
                "border-kelana-olive bg-kelana-olive text-white":
                  item.isRefined,
                "border-ui-border-base text-ui-fg-subtle hover:border-kelana-olive hover:text-kelana-ink":
                  !item.isRefined,
              }
            )}
            data-testid={`refinement-${attribute}`}
          >
            {item.label}
            <span
              className={clsx({
                "text-white/70": item.isRefined,
                "text-ui-fg-muted": !item.isRefined,
              })}
            >
              ({item.count})
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default RefinementGroup