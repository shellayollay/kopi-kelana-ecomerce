"use client"

import clsx from "clsx"
import { useRefinementList } from "react-instantsearch"

import { OPTION_VALUES_ATTRIBUTE } from "./attributes"

const FACET_LIMIT = 200

type OptionGroup = {
  title: string
  values: {
    label: string
    value: string
    count: number
    isRefined: boolean
  }[]
}

function groupItems(
  items: ReturnType<typeof useRefinementList>["items"]
): OptionGroup[] {
  const groups = new Map<string, OptionGroup>()

  for (const item of items) {
    const separator = item.label.indexOf(":")

    if (separator < 1) {
      continue
    }

    const title = item.label.slice(0, separator)
    const label = item.label.slice(separator + 1)

    if (!groups.has(title)) {
      groups.set(title, { title, values: [] })
    }

    groups.get(title)!.values.push({
      label,
      value: item.value,
      count: item.count,
      isRefined: item.isRefined,
    })
  }

  return Array.from(groups.values())
}

const OptionRefinements = () => {
  const { items, refine } = useRefinementList({
    attribute: OPTION_VALUES_ATTRIBUTE,
    limit: FACET_LIMIT,
    // Alphabetical keeps a size or colour list stable as counts move around.
    sortBy: ["name:asc"],
    operator: "and",
  })

  const groups = groupItems(items)

  if (!groups.length) {
    return null
  }

  return (
    <>
      {groups.map((group) => (
        <div
          key={group.title}
          className="flex flex-col gap-3 py-4 small:flex-row small:items-start small:gap-6"
        >
          <span className="shrink-0 text-xs font-semibold uppercase tracking-widest text-kelana-ink small:w-24 small:pt-2.5">
            {group.title}
          </span>
          <div className="flex flex-wrap gap-2">
            {group.values.map((value) => (
              <button
                key={value.value}
                type="button"
                onClick={() => refine(value.value)}
                aria-pressed={value.isRefined}
                className={clsx(
                  "border text-small-regular h-9 rounded-full px-4 flex items-center gap-x-1.5 transition-colors duration-150",
                  {
                    "border-kelana-olive bg-kelana-olive text-white":
                      value.isRefined,
                    "border-ui-border-base text-ui-fg-subtle hover:border-kelana-olive hover:text-kelana-ink":
                      !value.isRefined,
                  }
                )}
                data-testid="option-refinement"
              >
                {value.label}
                <span
                  className={clsx({
                    "text-white/70": value.isRefined,
                    "text-ui-fg-muted": !value.isRefined,
                  })}
                >
                  ({value.count})
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  )
}

export default OptionRefinements