"use client"

import { useEffect, useState } from "react"

type WhatsappCms = {
  whatsappNumber: string
  whatsappMessage: string
  whatsappEnabled: boolean
  workingHours: string
  navBrandName: string
}

const DEFAULT_WA: WhatsappCms = {
  whatsappNumber: "6281234567890",
  whatsappMessage: "Halo Kopi Kelana, saya ingin bertanya tentang produk kopi.",
  whatsappEnabled: true,
  workingHours: "Senin - Jumat: 09:00 - 17:00 WIB",
  navBrandName: "Kopi Kelana",
}

function formatDisplayPhone(raw: string) {
  const digits = raw.replace(/\D/g, "")
  if (!digits) return "-"
  return digits.startsWith("62") ? `+${digits}` : digits
}

export default function WhatsappButton() {
  const [open, setOpen] = useState(false)
  const [cms, setCms] = useState<WhatsappCms>(DEFAULT_WA)

  useEffect(() => {
    const baseUrl = (
      process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
    ).replace(/\/+$/, "")
    const pubKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

    fetch(`${baseUrl}/store/cms`, {
      headers: pubKey ? { "x-publishable-api-key": pubKey } : undefined,
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return
        setCms({
          whatsappNumber: data.whatsappNumber || DEFAULT_WA.whatsappNumber,
          whatsappMessage: data.whatsappMessage || DEFAULT_WA.whatsappMessage,
          whatsappEnabled:
            typeof data.whatsappEnabled === "boolean"
              ? data.whatsappEnabled
              : true,
          workingHours: data.workingHours || DEFAULT_WA.workingHours,
          navBrandName: data.navBrandName || DEFAULT_WA.navBrandName,
        })
      })
      .catch(() => {})
  }, [])

  if (!cms.whatsappEnabled) return null

  const cleanNumber = cms.whatsappNumber.replace(/\D/g, "")
  const waUrl = new URL("https://wa.me")
waUrl.pathname = "/" + cleanNumber
waUrl.searchParams.set("text", cms.whatsappMessage)
const waHref = waUrl.toString()

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-80 overflow-hidden rounded-2xl border border-ui-border-base bg-white text-kelana-ink shadow-xl">
          <div className="flex items-center justify-between bg-[#128C7E] px-4 py-3 text-white">
            <div>
              <p className="text-sm font-bold">{cms.navBrandName}</p>
              <p className="text-[11px] text-white/85">{cms.workingHours}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup info WhatsApp"
              className="rounded-full px-2 py-0.5 text-sm font-bold hover:bg-white/20"
            >
              ×
            </button>
          </div>

          <div className="space-y-3 p-4 text-sm">
            <div className="rounded-xl bg-ui-bg-subtle p-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-ui-fg-subtle">
                Nomor WhatsApp
              </p>
              <p className="mt-0.5 font-semibold text-kelana-ink">
                {formatDisplayPhone(cleanNumber)}
              </p>
            </div>

            <div className="rounded-xl border border-ui-border-base p-3 text-xs text-ui-fg-subtle">
              “{cms.whatsappMessage}”
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full rounded-full bg-[#25D366] px-4 py-2.5 text-center text-xs font-bold text-white transition-opacity hover:opacity-90"
            >
              Mulai Chat WhatsApp
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="WhatsApp Customer Service"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105"
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2Zm5.77 14.01c-.24.68-1.42 1.3-1.96 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.37-.14-.19-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1.01-2.41.26-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38Z" />
        </svg>
      </button>
    </div>
  )
}
