import { Suspense } from "react"

import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listRegions } from "@lib/data/regions"
import { getCmsSettings } from "@lib/data/cms"
import { StoreRegion } from "@medusajs/types"
import KelanaMascot from "@modules/common/components/kelana-mascot"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import WaveEdge from "@modules/common/components/wave-edge"
import CartButton from "@modules/layout/components/cart-button"
import SideMenu from "@modules/layout/components/side-menu"


const iconProps = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
}

const CatalogIcon = () => (
  <svg {...iconProps}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  </svg>
)

const UserIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20c0-3.9 3.4-6 7.5-6s7.5 2.1 7.5 6" />
  </svg>
)

const CartIcon = () => (
  <svg {...iconProps}>
    <path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6" />
    <circle cx="9.5" cy="20" r="1" />
    <circle cx="17" cy="20" r="1" />
  </svg>
)

const iconLink =
  "flex h-10 w-10 items-center justify-center rounded-full text-kelana-ink transition-colors hover:bg-kelana-olive/10 hover:text-kelana-olive"

export default async function Nav() {
  const [regions, locales, currentLocale, cms] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
    getCmsSettings(),
  ])

  return (
    <div className="sticky top-0 inset-x-0 z-50 group">
      <header className="relative h-16 mx-auto duration-200 bg-kelana-ivory">
        <nav className="content-container txt-xsmall-plus text-ui-fg-subtle flex items-center justify-between w-full h-full text-small-regular">
          <div className="flex-1 basis-0 h-full flex items-center">
            <div className="h-full">
              <SideMenu regions={regions} locales={locales} currentLocale={currentLocale} />
            </div>
          </div>

          <div className="flex items-center h-full">
            <LocalizedClientLink
              href="/"
              className="flex items-center gap-x-2 text-kelana-olive transition-colors hover:text-kelana-olive-dark"
              data-testid="nav-store-link"
            >
              <>
                <span className="hidden xsmall:block">
                  <KelanaMascot size={36} />
                </span>
                <span
                  className="text-base font-bold uppercase tracking-[0.15em] small:text-xl small:tracking-[0.25em]"
                  style={{ fontFamily: '"Fredoka", "DM Sans", sans-serif' }}
                >
                  {cms.navBrandName || "Kopi Kelana"}
                </span>
              </>
            </LocalizedClientLink>
          </div>

          <div className="flex items-center gap-x-2 h-full flex-1 basis-0 justify-end">
            <LocalizedClientLink
              className={iconLink}
              href="/store"
              aria-label="Katalog"
              title="Katalog"
              data-testid="nav-catalog-link"
            >
              <CatalogIcon />
            </LocalizedClientLink>
            <LocalizedClientLink
              className={iconLink}
              href="/account"
              aria-label="Akun"
              title="Akun"
              data-testid="nav-account-link"
            >
              <UserIcon />
            </LocalizedClientLink>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className={iconLink}
                  href="/cart"
                  aria-label="Keranjang"
                  title="Keranjang"
                  data-testid="nav-cart-link"
                >
                  <CartIcon />
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>

        <WaveEdge className="pointer-events-none absolute inset-x-0 top-full h-6 w-full" />
      </header>
    </div>
  )
}