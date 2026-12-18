import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Button, Input, Textarea, toast } from "@medusajs/ui"
import { useEffect, useState } from "react"

type BroadcastLog = {
  id: string
  subject: string
  segment: string
  recipients_count: number
  sent_at: string
  status: string
}

const BroadcastPromoPage = () => {
  const [subject, setSubject] = useState("")
  const [segment, setSegment] = useState("all")
  const [customEmails, setCustomEmails] = useState("")
  const [message, setMessage] = useState("")
  const [logs, setLogs] = useState<BroadcastLog[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch("/admin/broadcast")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.broadcasts)) setLogs(data.broadcasts)
      })
      .catch(() => {})
  }, [])

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/admin/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          segment,
          custom_emails: customEmails,
          message,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Gagal mengirim broadcast")
        return
      }
      setLogs(data.broadcasts || [])
      setSubject("")
      setMessage("")
      toast.success(`Broadcast diproses (${data.broadcast.recipients_count} penerima)`)
    } catch {
      toast.error("Terjadi kesalahan saat mengirim broadcast")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container className="divide-y p-6 space-y-6">
      <div>
        <Heading level="h1">Broadcast Promo Email</Heading>
        <p className="text-ui-fg-subtle text-small-regular mt-1">
          Kirim newsletter dan promo massal ke segmen pelanggan melalui SMTP sandbox.
        </p>
      </div>

      <form onSubmit={handleSend} className="pt-4 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-small font-medium">Judul Email Promo</label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Promo Flash Sale Gayo Akhir Pekan"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-small font-medium">Segmen Pelanggan</label>
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              className="mt-1 w-full rounded-md border px-3 py-2 text-small bg-ui-bg-field"
            >
              <option value="all">Semua Pelanggan Terdaftar</option>
              <option value="silver">Silver Member</option>
              <option value="gold">Gold Member</option>
              <option value="platinum">Platinum Member</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-small font-medium">
            Email Uji Khusus (opsional, pisahkan dengan koma)
          </label>
          <Input
            value={customEmails}
            onChange={(e) => setCustomEmails(e.target.value)}
            placeholder="uji1@kopikelana.id, uji2@kopikelana.id"
            className="mt-1"
          />
        </div>

        <div>
          <label className="text-small font-medium">Isi Pesan Promo</label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Nikmati potongan khusus biji kopi pilihan minggu ini di Kopi Kelana."
            rows={4}
            className="mt-1"
          />
        </div>

        <Button type="submit" isLoading={loading}>
          Kirim Broadcast Promo
        </Button>
      </form>

      <div className="pt-4 space-y-3">
        <Heading level="h2">Riwayat Pengiriman Broadcast</Heading>
        {logs.length === 0 ? (
          <p className="text-small text-ui-fg-subtle">Belum ada riwayat broadcast.</p>
        ) : (
          <div className="space-y-2">
            {logs.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border p-3 flex items-center justify-between text-small"
              >
                <div>
                  <p className="font-semibold">{item.subject}</p>
                  <p className="text-xs text-ui-fg-subtle">
                    Segmen: {item.segment} · Penerima: {item.recipients_count} · {item.status}
                  </p>
                </div>
                <span className="text-xs text-ui-fg-subtle">
                  {new Date(item.sent_at).toLocaleString("id-ID")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Broadcast Promo",
  icon: undefined,
})

export default BroadcastPromoPage
