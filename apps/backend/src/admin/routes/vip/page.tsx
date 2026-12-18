import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Button, Input, toast } from "@medusajs/ui"
import { useEffect, useState } from "react"

type VipMember = {
  id: string
  email: string
  name: string
  plan: "monthly" | "yearly"
  status: "active" | "expired"
  expiresAt: string
  points: number
  benefit: string
}

const VipAdminPage = () => {
  const [members, setMembers] = useState<VipMember[]>([])
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [plan, setPlan] = useState<"monthly" | "yearly">("monthly")
  const [points, setPoints] = useState("0")
  const [loading, setLoading] = useState(false)

  const loadMembers = () => {
    fetch("/admin/vip")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.members)) setMembers(data.members)
      })
      .catch(() => {})
  }

  useEffect(() => {
    loadMembers()
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    try {
      const res = await fetch("/admin/vip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name,
          plan,
          points: Number(points) || 0,
        }),
      })
      if (res.ok) {
        toast.success("Member VIP disimpan")
        setEmail("")
        setName("")
        setPoints("0")
        loadMembers()
      } else {
        toast.error("Gagal menyimpan member VIP")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container className="divide-y p-6">
      <div className="pb-4">
        <Heading level="h1">Member VIP & Benefit</Heading>
        <p className="text-ui-fg-subtle text-small-regular mt-1">
          Kelola pelanggan berlangganan VIP (Bulanan / Tahunan), masa aktif, poin, dan benefit khusus.
        </p>
      </div>

      <form onSubmit={handleAdd} className="grid grid-cols-4 gap-3 py-5">
        <Input
          placeholder="Email pelanggan"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          placeholder="Nama pelanggan"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <select
          value={plan}
          onChange={(e) =>
            setPlan(e.target.value === "yearly" ? "yearly" : "monthly")
          }
          className="rounded-md border px-3 py-2 text-sm"
        >
          <option value="monthly">Bulanan (Rp 150.000)</option>
          <option value="yearly">Tahunan (Rp 1.500.000)</option>
        </select>
        <div className="flex gap-2">
          <Input
            type="number"
            placeholder="Poin"
            value={points}
            onChange={(e) => setPoints(e.target.value)}
          />
          <Button type="submit" isLoading={loading}>
            Simpan
          </Button>
        </div>
      </form>

      <div className="pt-5 space-y-2">
        {members.length === 0 ? (
          <p className="text-sm text-ui-fg-subtle">Belum ada member VIP aktif.</p>
        ) : (
          members.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-lg border p-3 text-sm"
            >
              <div>
                <div className="font-semibold">
                  {m.name} ({m.email})
                </div>
                <div className="text-xs text-ui-fg-subtle">{m.benefit}</div>
              </div>
              <div className="text-right text-xs">
                <div className="font-semibold uppercase">
                  {m.plan === "yearly" ? "Tahunan" : "Bulanan"} · {m.status}
                </div>
                <div>
                  Berlaku s/d {m.expiresAt} · {m.points} Poin
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Container>
  )
}

export const config = defineRouteConfig({ label: "Member VIP" })
export default VipAdminPage
