import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Button, Table, Badge, toast } from "@medusajs/ui"
import { useEffect, useState } from "react"

const ReturnRequestsAdminPage = () => {
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const loadRequests = () => {
    fetch("/admin/return-requests")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.return_requests) {
          setRequests(data.return_requests)
        }
      })
      .catch((err) => console.error(err))
  }

  useEffect(() => {
    loadRequests()
  }, [])

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/admin/return-requests/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        toast.success(`Status berhasil diubah menjadi ${newStatus}`)
        loadRequests()
      } else {
        toast.error("Gagal mengubah status pengajuan")
      }
    } catch (err) {
      toast.error("Terjadi kesalahan sistem")
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "disetujui":
        return <Badge color="green">Disetujui - Silakan Kirim Barang</Badge>
      case "ditolak":
        return <Badge color="red">Ditolak</Badge>
      case "selesai":
      case "selesai_refund":
        return <Badge color="purple">Refund Selesai</Badge>
      default:
        return <Badge color="orange">Menunggu Konfirmasi Admin</Badge>
    }
  }

  return (
    <Container className="divide-y p-6">
      <div className="pb-4">
        <Heading level="h1">Pengajuan Retur & Komplain</Heading>
        <p className="text-ui-fg-subtle text-small-regular mt-1">
          Daftar pengajuan retur dan komplain dari pelanggan beserta nomor rekening/e-wallet dan nomor resi pengembalian barang.
        </p>
      </div>

      <div className="pt-6">
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Pesanan</Table.HeaderCell>
              <Table.HeaderCell>Pelanggan</Table.HeaderCell>
              <Table.HeaderCell>Item / Alasan / Resi Balik</Table.HeaderCell>
              <Table.HeaderCell>Info Rekening / E-Wallet</Table.HeaderCell>
              <Table.HeaderCell>Status</Table.HeaderCell>
              <Table.HeaderCell className="text-right">Aksi</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {requests.length === 0 ? (
              <Table.Row>
                <Table.Cell colSpan={6} className="text-center text-ui-fg-subtle py-8">
                  Belum ada pengajuan retur atau komplain.
                </Table.Cell>
              </Table.Row>
            ) : (
              requests.map((req) => (
                <Table.Row key={req.id}>
                  <Table.Cell className="font-semibold">
                    #{req.display_id}
                    <div className="text-xs text-ui-fg-subtle font-normal">
                      {new Date(req.created_at).toLocaleString("id-ID")}
                    </div>
                  </Table.Cell>
                  <Table.Cell>{req.customer_email}</Table.Cell>
                   <Table.Cell>
                     <div className="font-medium text-xs text-ui-fg-base mb-1">
                       {req.items?.map((item: any) => `${item.title || item.product_title} (${item.quantity}x)`).join(", ")}
                     </div>
                     <p className="text-small text-ui-fg-subtle italic">"{req.reason}"</p>
                     {req.evidence_url && (
                       <div className="mt-1">
                         <a href={req.evidence_url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 underline font-medium">
                           Lihat Bukti Foto/Video ↗
                         </a>
                       </div>
                     )}
                     {req.tracking_number && (
                       <div className="mt-2 p-2 bg-kelana-ivory rounded-lg border border-kelana-olive/20 text-xs">
                         <span className="font-semibold text-kelana-olive">Resi Balik Pelanggan:</span><br />
                         <span>{req.courier_name || "Kurir"} - <strong className="font-mono">{req.tracking_number}</strong></span>
                       </div>
                     )}
                   </Table.Cell>
                   <Table.Cell>
                     <div className="font-mono text-xs font-semibold text-kelana-olive">
                       {req.bank_account || "(Xendit Automated Refund)"}
                     </div>
                     <div className="text-2xs text-ui-fg-subtle">
                       Provider: {req.payment_provider || "Xendit"}
                     </div>
                   </Table.Cell>
                   <Table.Cell>{getStatusBadge(req.status)}</Table.Cell>
                   <Table.Cell className="text-right space-x-2">
                     <div className="flex justify-end gap-1">
                       {req.status === "pending" && (
                         <>
                           <Button
                             size="small"
                             variant="secondary"
                             isLoading={loading}
                             onClick={() => handleUpdateStatus(req.id, "disetujui")}
                           >
                             Setujui
                           </Button>
                           <Button
                             size="small"
                             variant="danger"
                             isLoading={loading}
                             onClick={() => handleUpdateStatus(req.id, "ditolak")}
                           >
                             Tolak
                           </Button>
                         </>
                       )}
                       {req.status === "disetujui" && (
                         <Button
                           size="small"
                           variant="primary"
                           isLoading={loading}
                           onClick={() => handleUpdateStatus(req.id, "selesai_refund")}
                         >
                           Tandai Refund Selesai
                         </Button>
                       )}
                     </div>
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
  label: "Retur & Komplain",
  icon: undefined,
})

export default ReturnRequestsAdminPage
