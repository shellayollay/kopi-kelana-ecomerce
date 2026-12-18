import { Metadata } from "next"
import Link from "next/link"

import KelanaMascot from "@modules/common/components/kelana-mascot"

export const metadata: Metadata = {
  title: "404",
  description: "Halaman tidak ditemukan",
}

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-y-6 px-6 py-16 text-center">
      <div className="relative">
        <KelanaMascot size={140} mood="confused" animated />
        <span
          aria-hidden
          className="absolute -right-6 -top-4 rotate-12 rounded-full bg-kelana-ivory px-3.5 py-1 text-2xl font-bold text-kelana-olive shadow-md ring-2 ring-white"
        >
          ?
        </span>
      </div>

      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-kelana-olive">
        Error 404
      </p>
      <h1 className="text-4xl font-bold leading-tight text-kelana-ink small:text-5xl">
        Waduh, tersesat?
      </h1>
      <p className="max-w-md text-ui-fg-subtle">
        Halaman yang kamu cari tidak ada atau sudah pindah. Yuk balik ke jalur
        yang benar.
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="flex h-12 items-center justify-center rounded-full bg-kelana-olive px-8 text-sm font-semibold text-white transition-colors hover:bg-kelana-olive-dark"
        >
          Ke beranda
        </Link>
        <Link
          href="/store"
          className="flex h-12 items-center justify-center rounded-full border border-ui-border-base bg-white px-8 text-sm font-semibold text-kelana-ink transition-colors hover:border-kelana-olive hover:text-kelana-olive"
        >
          Lihat katalog
        </Link>
      </div>
    </div>
  )
}