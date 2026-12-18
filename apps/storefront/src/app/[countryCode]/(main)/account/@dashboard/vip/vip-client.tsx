"use client"

import { useEffect, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"

type VipVoucher = {
  code: string
  discount: number
  used: boolean
  createdAt: string
  expires_at?: string
  title?: string
  description?: string
  status?: string
}

type VipMember = {
  id: string
  email: string
  name: string
  plan: "monthly" | "yearly"
  status: "active" | "pending_payment" | "expired"
  expiresAt: string
  points: number
  benefit: string
  invoiceUrl?: string
  vouchers?: VipVoucher[]
}

const BACKEND_URL = (
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
).replace(/\/+$/, "")
const PUB_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

function buildHeaders(json = false, auth = ""): HeadersInit {
  const headers: Record<string, string> = {}
  if (json) headers["Content-Type"] = "application/json"
  if (PUB_KEY) headers["x-publishable-api-key"] = PUB_KEY
  if (auth) headers["Authorization"] = auth
  return headers
}

export default function VipDashboardClient({
  customerEmail,
  customerName,
  authorization,
}: {
  customerEmail: string
  customerName: string
  authorization: string
}) {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [member, setMember] = useState<VipMember | null>(null)
  const [loadingPlan, setLoadingPlan] = useState<"monthly" | "yearly" | null>(
    null
  )
  const [redeeming, setRedeeming] = useState(false)
  const [message, setMessage] = useState("")

  const loadVipStatus = async () => {
    try {
      const query = customerEmail ? `?email=${encodeURIComponent(customerEmail)}` : ""
      const res = await fetch(
        `${BACKEND_URL}/store/vip${query}`,
        { headers: buildHeaders(false, authorization), cache: "no-store" }
      )
      if (!res.ok) return
      const data = await res.json()
      setMember(data?.member || (data?.is_vip ? data : null))
    } catch {}
  }

  useEffect(() => {
    const paymentSuccess = searchParams?.get("payment") === "success"
    const externalId = searchParams?.get("external_id")
    const vipPaidId = searchParams?.get("vip_paid") || searchParams?.get("external_id")

    if ((paymentSuccess || vipPaidId) && customerEmail) {
      fetch(`${BACKEND_URL}/store/vip/verify`, {
        method: "POST",
        headers: buildHeaders(true, authorization),
        body: JSON.stringify({ email: customerEmail, external_id: externalId || vipPaidId }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then(async (d) => {
          if (d?.member) {
            setMember(d.member)
            setMessage("Pembayaran Xendit berhasil! Status VIP Anda aktif secara permanen.")
          }
          await loadVipStatus()
          if (typeof window !== "undefined") {
            router.replace(window.location.pathname)
          }
        })
        .catch(async () => {
          await loadVipStatus()
          if (typeof window !== "undefined") {
            router.replace(window.location.pathname)
          }
        })
      return
    }
    loadVipStatus()
  }, [customerEmail, searchParams, router, authorization])

  const handleUpgrade = async (plan: "monthly" | "yearly") => {
    if (!customerEmail) {
      setMessage("Sesi login tidak ditemukan, silakan login ulang.")
      return
    }
    setLoadingPlan(plan)
    setMessage("")
    try {
      const res = await fetch(`${BACKEND_URL}/store/vip/subscribe`, {
        method: "POST",
        headers: buildHeaders(true, authorization),
        body: JSON.stringify({
          email: customerEmail,
          name: customerName,
          plan,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data?.error || "Gagal memproses langganan VIP.")
        return
      }
      setMember(data.member)
      if (data.invoice_url) {
        setMessage("Mengarahkan ke halaman pembayaran Xendit...")
        window.location.href = data.invoice_url
        return
      }
      setMessage(
        `Paket VIP ${
          plan === "yearly" ? "Tahunan" : "Bulanan"
        } aktif hingga ${data.member.expiresAt}.`
      )
    } catch {
      setMessage("Tidak dapat terhubung ke backend.")
    } finally {
      setLoadingPlan(null)
    }
  }

  const handleRedeem = async (pointsToRedeem: number) => {
    if (!customerEmail) return
    setRedeeming(true)
    setMessage("")
    try {
      const res = await fetch(`${BACKEND_URL}/store/vip/redeem`, {
        method: "POST",
        headers: buildHeaders(true, authorization),
        body: JSON.stringify({ email: customerEmail, pointsToRedeem }),
      })
      const data = await res.json()
      if (!res.ok) {
        setMessage(data?.error || "Gagal menukar poin.")
        return
      }
      setMember(data.member)
      setMessage(
        `Berhasil menukar ${pointsToRedeem} poin menjadi voucer ${data.voucher.code} (Rp ${data.voucher.discount.toLocaleString("id-ID")}).`
      )
    } catch {
      setMessage("Gagal terhubung ke server saat menukar poin.")
    } finally {
      setRedeeming(false)
    }
  }

  const isActive = member?.status === "active"
  const isPending = member?.status === "pending_payment"
  const points = member?.points ?? 0
  const vouchers = Array.isArray(member?.vouchers) ? member.vouchers : []

  return (
    <div className="space-y-6 rounded-2xl border border-ui-border-base bg-white p-6">
      <div>
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-kelana-ink">
            Membership VIP & Poin Loyalitas
          </h1>
          {isActive && (
            <span className="inline-flex items-center rounded-full bg-kelana-olive/10 px-3 py-1 text-xs font-semibold text-kelana-olive">
              VIP Member Aktif
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-ui-fg-subtle">
          Akun aktif: <span className="font-semibold">{customerEmail || "-"}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 small:grid-cols-3">
        <div className="rounded-xl border border-ui-border-base p-4">
          <p className="text-xs uppercase text-ui-fg-subtle">Status VIP</p>
          <p className="mt-1 text-lg font-bold">
            {isActive
              ? `VIP ${member?.plan === "yearly" ? "Tahunan" : "Bulanan"}`
              : isPending
              ? "Menunggu Pembayaran Xendit"
              : "Non-VIP (Reguler)"}
          </p>
          <p className="mt-1 text-xs text-ui-fg-subtle">
            {isActive
              ? `Aktif s/d ${member?.expiresAt}`
              : isPending
              ? "Selesaikan pembayaran invoice Xendit untuk mengaktifkan"
              : "Belum berlangganan paket VIP"}
          </p>
        </div>

        <div className="rounded-xl border border-ui-border-base p-4">
          <p className="text-xs uppercase text-ui-fg-subtle">Saldo Poin</p>
          <p className="mt-1 text-lg font-bold">{points} Poin</p>
          <p className="mt-1 text-xs text-ui-fg-subtle">
            {isActive
              ? member?.plan === "yearly"
                ? "Pengali poin: 2x (1 poin / Rp 10.000)"
                : "Pengali poin: 1,5x (1 poin / Rp 10.000)"
              : "Pengali poin standar: 1x"}
          </p>
        </div>

        <div className="rounded-xl border border-ui-border-base p-4">
          <p className="text-xs uppercase text-ui-fg-subtle">Benefit Aktif</p>
          <p className="mt-1 text-sm font-semibold">
            {isActive
              ? member?.benefit
              : "Aktifkan paket Bulanan atau Tahunan untuk membuka benefit VIP."}
          </p>
        </div>
      </div>

      {isPending && member?.invoiceUrl && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-amber-900">
            Tagihan Membership VIP Anda menunggu pembayaran via Xendit.
          </p>
          <button
            type="button"
            onClick={() => {
              if (member.invoiceUrl) {
                window.location.href = member.invoiceUrl
              }
            }}
            className="rounded-full bg-kelana-ink px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Lanjutkan Pembayaran Xendit
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={loadingPlan !== null}
          onClick={() => handleUpgrade("monthly")}
          className="rounded-full border border-kelana-ink px-5 py-2.5 text-sm font-semibold text-kelana-ink disabled:opacity-50"
        >
          {loadingPlan === "monthly"
            ? "Memproses..."
            : "Upgrade Bulanan (Rp 150.000)"}
        </button>

        <button
          type="button"
          disabled={loadingPlan !== null}
          onClick={() => handleUpgrade("yearly")}
          className="rounded-full bg-kelana-ink px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {loadingPlan === "yearly"
            ? "Memproses..."
            : "Upgrade Tahunan (Rp 1.500.000)"}
        </button>
      </div>

      {isActive && (
        <div className="rounded-xl border border-ui-border-base bg-stone-50 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-kelana-ink">
                Tukar Poin Loyalitas ke Voucer Diskon
              </p>
              <p className="text-xs text-ui-fg-subtle">
                100 Poin = Voucer Rp 25.000 • 200 Poin = Voucer Rp 60.000
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={redeeming || points < 100}
                onClick={() => handleRedeem(100)}
                className="rounded-lg border border-kelana-ink bg-white px-3 py-1.5 text-xs font-semibold text-kelana-ink disabled:opacity-40"
              >
                Tukar 100 Poin (Rp 25.000)
              </button>
              <button
                type="button"
                disabled={redeeming || points < 200}
                onClick={() => handleRedeem(200)}
                className="rounded-lg bg-kelana-ink px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                Tukar 200 Poin (Rp 60.000)
              </button>
            </div>
          </div>

          {vouchers.length > 0 && (
            <div className="pt-2 border-t border-ui-border-base">
              <p className="text-xs font-semibold text-ui-fg-subtle mb-2">
                Voucer Milik Anda:
              </p>
              <div className="flex flex-wrap gap-2">
                {vouchers.map((v) => (
                  <span
                    key={v.code}
                    className="inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-mono font-semibold text-emerald-900"
                  >
                    {v.code} — Potongan Rp {(v.discount || 25000).toLocaleString("id-ID")}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {message && <p className="text-sm font-medium text-emerald-700">{message}</p>}
    </div>
  )
}
