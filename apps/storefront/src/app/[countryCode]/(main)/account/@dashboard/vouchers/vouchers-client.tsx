"use client"

import { useEffect, useState } from "react"
import { Heading, Text } from "@modules/common/components/ui"

const BACKEND_URL = (
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
).replace(/\/+$/, "")
const PUB_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

function buildHeaders(auth = ""): HeadersInit {
  const headers: Record<string, string> = {}
  if (PUB_KEY) headers["x-publishable-api-key"] = PUB_KEY
  if (auth) headers["Authorization"] = auth
  return headers
}

type VoucherItem = {
  id?: string
  code: string
  title?: string
  description?: string
  status?: string
  expires_at?: string
  discount?: number
  value?: number
}

export default function VouchersClient({
  customerEmail,
  authorization,
}: {
  customerEmail: string
  authorization: string
}) {
  const [vouchers, setVouchers] = useState<VoucherItem[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState("")

  useEffect(() => {
    const url = customerEmail
      ? `${BACKEND_URL}/store/customers/me/vouchers?email=${encodeURIComponent(customerEmail)}`
      : `${BACKEND_URL}/store/vouchers`

    fetch(url, { headers: buildHeaders(authorization), cache: "no-store" })
      .then((res) => res.json())
      .then((data: { vouchers?: VoucherItem[] }) => {
        if (data && data.vouchers) {
          setVouchers(data.vouchers)
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }, [customerEmail, authorization])

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(""), 2500)
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <Heading level="h1" className="text-2xl font-bold">Voucher Wallet Saya</Heading>
        <Text className="text-ui-fg-subtle mt-1">
          Daftar voucher VIP, penukaran poin, dan promo publik yang tersedia untuk akunmu di Kopi Kelana.
        </Text>
      </div>

      {loading ? (
        <p className="text-sm text-ui-fg-subtle">Memuat voucher...</p>
      ) : vouchers.length === 0 ? (
        <p className="text-sm text-ui-fg-subtle">Belum ada voucher tersedia.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vouchers.map((v, i) => (
            <div key={v.id || i} className="p-5 border border-ui-border-base rounded-2xl bg-white shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="px-3 py-1 bg-kelana-olive/10 text-kelana-olive font-mono font-bold rounded-lg text-xs">
                    {v.code}
                  </span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${v.status === "used" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
                    {v.status === "used" ? "Terpakai" : "Tersedia"}
                  </span>
                </div>
                <h3 className="font-bold text-base text-kelana-ink mb-1">{v.title}</h3>
                <p className="text-sm text-ui-fg-subtle">{v.description}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-ui-border-base">
                <span className="text-xs text-ui-fg-muted">
                  Berlaku s/d: {v.expires_at ? new Date(v.expires_at).toLocaleDateString("id-ID") : "Selamanya"}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(v.code)}
                  className="rounded-lg bg-kelana-ink px-4 py-1.5 text-xs font-semibold text-white hover:bg-kelana-ink/90 transition-colors"
                >
                  {copiedCode === v.code ? "Berhasil Disalin!" : "Salin Kode"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
