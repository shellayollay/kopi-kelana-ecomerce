"use client"

import { MagnifyingGlass, XMarkMini } from "@medusajs/icons"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"

const DEBOUNCE_MS = 300

const NavSearchBar = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentQuery = searchParams.get("q") || ""

  const [query, setQuery] = useState(currentQuery)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    setQuery(searchParams.get("q") || "")
  }, [searchParams])

  const handleSearch = (searchQuery: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (searchQuery.trim()) {
      params.set("q", searchQuery.trim())
    } else {
      params.delete("q")
    }

    const searchStr = params.toString()
    const targetUrl = `/store${searchStr ? `?${searchStr}` : ""}`

    if (pathname.includes("/store")) {
      router.replace(targetUrl, { scroll: false })
    } else {
      router.push(targetUrl)
    }
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      handleSearch(val)
    }, DEBOUNCE_MS)
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (timer.current) window.clearTimeout(timer.current)
    handleSearch(query)
  }

  const clear = () => {
    if (timer.current) window.clearTimeout(timer.current)
    setQuery("")
    handleSearch("")
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex items-center gap-x-2 h-10 w-36 xsmall:w-48 small:w-56 medium:w-64 rounded-full border border-ui-border-base bg-white px-3.5 text-xs transition-colors focus-within:border-kelana-olive hover:border-kelana-olive"
      data-testid="nav-search-bar-form"
    >
      <MagnifyingGlass className="shrink-0 text-ui-fg-muted w-4 h-4" />
      <input
        type="search"
        value={query}
        onChange={onChange}
        placeholder="Cari kopi..."
        aria-label="Cari kopi"
        className="w-full bg-transparent text-ui-fg-base outline-none placeholder:text-ui-fg-muted [&::-webkit-search-cancel-button]:hidden"
        data-testid="nav-search-bar-input"
      />
      {query && (
        <button
          type="button"
          onClick={clear}
          aria-label="Hapus pencarian"
          className="shrink-0 text-ui-fg-muted hover:text-ui-fg-base"
          data-testid="nav-search-bar-clear"
        >
          <XMarkMini className="w-4 h-4" />
        </button>
      )}
    </form>
  )
}

export default NavSearchBar
