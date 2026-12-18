import { Heading } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import React from "react"

const Help = () => {
  return (
    <div>
      <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-900 mb-3">
        Butuh Bantuan?
      </h2>
      <div className="text-sm text-stone-600">
        <ul className="gap-y-2 flex flex-col">
          <li>
            <LocalizedClientLink href="/contact" className="hover:text-amber-900 transition-colors">
              Hubungi Kami
            </LocalizedClientLink>
          </li>
          <li>
            <LocalizedClientLink href="/contact" className="hover:text-amber-900 transition-colors">
              Retur & Pengembalian
            </LocalizedClientLink>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default Help
