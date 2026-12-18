import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Button, Input, Textarea, toast, Table } from "@medusajs/ui"
import { useEffect, useState } from "react"

const EmailLogsAdminPage = () => {
  const [logs, setLogs] = useState<any[]>([])
  const [testForm, setTestForm] = useState({
    to: "",
    subject: "Uji Kirim Email Kopi Kelana",
    body: "Halo, ini adalah pesan uji coba pengiriman email dari Medusa Admin."
  })
  const [loading, setLoading] = useState(false)

  const loadLogs = () => {
    fetch("/admin/email-logs")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.emailLogs) {
          setLogs(data.emailLogs)
        }
      })
      .catch((err) => console.error(err))
  }

  useEffect(() => {
    loadLogs()
  }, [])

  const handleTestSend = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/admin/email-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testForm)
      })
      if (res.ok) {
        toast.success("Uji kirim email berhasil dikirim & dicatat!")
        loadLogs()
      } else {
        toast.error("Gagal mengirim email uji.")
      }
    } catch (err) {
      toast.error("Terjadi kesalahan saat mengirim email.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container className="divide-y p-6 space-y-6">
      <div className="pb-4">
        <Heading level="h1">Log & Pengujian Email</Heading>
        <p className="text-ui-fg-subtle text-small-regular mt-1">
          Pantau riwayat pengiriman notifikasi email (order, pembayaran, abandoned cart) dan lakukan uji kirim email.
        </p>
      </div>

      <div className="pt-6">
        <Heading level="h2" className="mb-4">Uji Kirim Email</Heading>
        <form onSubmit={handleTestSend} className="space-y-4 max-w-xl">
          <div>
            <label className="text-small font-medium">Email Penerima</label>
            <Input
              type="email"
              value={testForm.to}
              onChange={(e) => setTestForm({ ...testForm, to: e.target.value })}
              placeholder="customer@example.com"
              required
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-small font-medium">Subjek Email</label>
            <Input
              value={testForm.subject}
              onChange={(e) => setTestForm({ ...testForm, subject: e.target.value })}
              required
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-small font-medium">Isi Pesan</label>
            <Textarea
              value={testForm.body}
              onChange={(e) => setTestForm({ ...testForm, body: e.target.value })}
              required
              className="mt-1"
            />
          </div>
          <Button type="submit" isLoading={loading}>
            Kirim Email Uji
          </Button>
        </form>
      </div>

      <div className="pt-6">
        <Heading level="h2" className="mb-4">Riwayat Log Email</Heading>
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Waktu</Table.HeaderCell>
              <Table.HeaderCell>Tipe</Table.HeaderCell>
              <Table.HeaderCell>Penerima</Table.HeaderCell>
              <Table.HeaderCell>Subjek</Table.HeaderCell>
              <Table.HeaderCell>Status</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {logs.length === 0 ? (
              <Table.Row>
                <Table.Cell colSpan={5} className="text-center text-ui-fg-subtle py-4">
                  Belum ada log email tercatat.
                </Table.Cell>
              </Table.Row>
            ) : (
              logs.map((log) => (
                <Table.Row key={log.id}>
                  <Table.Cell className="text-small">{new Date(log.created_at).toLocaleString()}</Table.Cell>
                  <Table.Cell>
                    <span className="px-2 py-1 rounded bg-ui-tag-neutral-bg text-ui-tag-neutral-text text-xsmall font-medium">
                      {log.type}
                    </span>
                  </Table.Cell>
                  <Table.Cell className="font-medium">{log.to}</Table.Cell>
                  <Table.Cell>{log.subject}</Table.Cell>
                  <Table.Cell>
                    <span className={log.status === "sent" ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}>
                      {log.status} {log.error ? `(${log.error})` : ""}
                    </span>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table>
      </div>
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Email Log",
  icon: undefined,
})

export default EmailLogsAdminPage
