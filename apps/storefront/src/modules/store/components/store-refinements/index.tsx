"use client"

import { LABELS_ATTRIBUTE } from "./attributes"
import CurrentRefinements from "./current-refinements"
import OnSaleToggle from "./on-sale-toggle"
import OptionRefinements from "./option-refinements"
import PriceRange from "./price-range"
import RefinementGroup from "./refinement-group"

const StoreRefinements = ({ currencyCode }: { currencyCode: string }) => {
  return (
    <div className="flex flex-col divide-y divide-ui-border-base">
      <OptionRefinements />
      <RefinementGroup attribute={LABELS_ATTRIBUTE} title="Labels" />
      <div className="py-4">
        <PriceRange currencyCode={currencyCode} />
      </div>
      <div className="py-4">
        <OnSaleToggle currencyCode={currencyCode} />
      </div>
      <CurrentRefinements currencyCode={currencyCode} />
    </div>
  )
}

export default StoreRefinements