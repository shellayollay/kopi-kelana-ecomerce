"use client"

import { Popover, PopoverPanel, Transition } from "@headlessui/react"
import useToggleState from "@lib/hooks/use-toggle-state"
import { ArrowRightMini, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text, clx } from "@modules/common/components/ui"
import { Fragment } from "react"
import CountrySelect from "../country-select"
import LanguageSelect from "../language-select"
import { Locale } from "@lib/data/locales"

const SideMenuItems = [
  { label: "Beranda", href: "/", testId: "home-link" },
  { label: "Katalog", href: "/store", testId: "store-link" },
  { label: "Akun", href: "/account", testId: "account-link" },
  { label: "Keranjang", href: "/cart", testId: "cart-link" },
]

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  locales: Locale[] | null
  currentLocale: string | null
}

const MenuIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    aria-hidden
  >
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
)

const SideMenu = ({ regions, locales, currentLocale }: SideMenuProps) => {
  const countryToggleState = useToggleState()
  const languageToggleState = useToggleState()

  return (
    <div className="h-full">
      <div className="flex items-center h-full">
        <Popover className="h-full flex">
          {({ open, close }) => (
            <>
              <div className="relative flex h-full">
                <Popover.Button
                  data-testid="nav-menu-button"
                  aria-label="Menu"
                  title="Menu"
                  className="relative flex h-10 w-10 items-center justify-center self-center rounded-full text-kelana-ink transition-colors duration-200 hover:bg-kelana-olive/10 hover:text-kelana-olive focus:outline-none"
                >
                  <MenuIcon />
                </Popover.Button>
              </div>

              {open && (
                <div
                  className="fixed inset-0 z-[50] bg-black/0 pointer-events-auto"
                  onClick={close}
                  data-testid="side-menu-backdrop"
                />
              )}

              <Transition
                show={open}
                as={Fragment}
                enter="transition ease-out duration-150"
                enterFrom="opacity-0"
                enterTo="opacity-100"
                leave="transition ease-in duration-150"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <PopoverPanel className="flex flex-col absolute w-full pr-4 sm:pr-0 sm:w-1/3 2xl:w-1/4 sm:min-w-min h-[calc(100vh-1rem)] z-[51] inset-x-0 text-sm text-ui-fg-on-color m-2">
                  <div
                    data-testid="nav-menu-popup"
                    className="flex h-full flex-col justify-between rounded-3xl bg-kelana-olive-dark p-8 shadow-2xl"
                  >
                    <div className="flex items-center justify-between" id="xmark">
                      <span className="text-xs font-semibold uppercase tracking-[0.3em] text-[#C9A24B]">
                        Menu
                      </span>
                      <button
                        data-testid="close-menu-button"
                        onClick={close}
                        aria-label="Tutup menu"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-kelana-ivory transition-colors hover:bg-white/10"
                      >
                        <XMark />
                      </button>
                    </div>

                    <ul className="flex flex-col gap-5 items-start justify-start">
                      {SideMenuItems.map((item, index) => {
                        return (
                          <li key={item.href} className="flex items-baseline gap-x-4">
                            <span className="text-xs font-semibold text-[#C9A24B]">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <LocalizedClientLink
                              href={item.href}
                              className="text-4xl font-bold leading-tight text-kelana-ivory transition-colors hover:text-[#C9A24B]"
                              onClick={close}
                              data-testid={item.testId}
                            >
                              {item.label}
                            </LocalizedClientLink>
                          </li>
                        )
                      })}
                    </ul>

                    <div className="flex flex-col gap-y-6">
                      {!!locales?.length && (
                        <div
                          className="flex justify-between"
                          onMouseEnter={languageToggleState.open}
                          onMouseLeave={languageToggleState.close}
                        >
                          <LanguageSelect
                            toggleState={languageToggleState}
                            locales={locales}
                            currentLocale={currentLocale}
                          />
                          <ArrowRightMini
                            className={clx(
                              "transition-transform duration-150",
                              languageToggleState.state ? "-rotate-90" : ""
                            )}
                          />
                        </div>
                      )}
                      <div
                        className="flex justify-between"
                        onMouseEnter={countryToggleState.open}
                        onMouseLeave={countryToggleState.close}
                      >
                        {regions && (
                          <CountrySelect
                            toggleState={countryToggleState}
                            regions={regions}
                          />
                        )}
                        <ArrowRightMini
                          className={clx(
                            "transition-transform duration-150",
                            countryToggleState.state ? "-rotate-90" : ""
                          )}
                        />
                      </div>
                      <Text className="flex justify-between border-t border-white/15 pt-4 txt-compact-small text-kelana-ivory/60">
                        © {new Date().getFullYear()} Kopi Kelana. Hak cipta
                        dilindungi.
                      </Text>
                    </div>
                  </div>
                </PopoverPanel>
              </Transition>
            </>
          )}
        </Popover>
      </div>
    </div>
  )
}

export default SideMenu