import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Button, Input, Textarea, toast, Table, Badge } from "@medusajs/ui"
import { useEffect, useState } from "react"

type AdminProduct = {
  id: string
  title: string
  thumbnail?: string
}

type FlashSaleItemConfig = {
  product_id: string
  discount_type: "percentage" | "fixed"
  discount_value: number
}

type FlashSale = {
  id: string
  title: string
  description: string
  discountPercentage: number
  startsAt: string
  expiresAt: string
  is_active: boolean
  productIds: string[]
  items: FlashSaleItemConfig[]
}

const FlashSalesAdminPage = () => {
  const [flashSales, setFlashSales] = useState<FlashSale[]>([])
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    id: "",
    title: "",
    description: "",
    discountPercentage: 15,
    startsAt: "",
    expiresAt: "",
    is_active: true,
  })

  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([])
  const [itemConfigs, setItemConfigs] = useState<Record<string, { discount_type: "percentage" | "fixed"; discount_value: number }>>({})

  const loadData = () => {
    fetch("/admin/flash-sales")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.flashSales) {
          setFlashSales(data.flashSales)
        }
      })
      .catch((err) => console.error(err))

    fetch("/admin/products?limit=100&fields=id,title,thumbnail")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.products)) {
          setProducts(data.products)
        }
      })
      .catch((err) => console.error(err))
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked
      setForm((prev) => ({ ...prev, [name]: checked }))
    } else {
      setForm((prev) => ({ ...prev, [name]: value }))
    }
  }

  const handleProductToggle = (productId: string) => {
    setSelectedProductIds((prev) => {
      const exists = prev.includes(productId)
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId]
      if (!exists && !itemConfigs[productId]) {
        setItemConfigs((ic) => ({
          ...ic,
          [productId]: { discount_type: "percentage", discount_value: Number(form.discountPercentage) || 15 },
        }))
      }
      return next
    })
  }

  const handleItemConfigChange = (productId: string, field: "discount_type" | "discount_value", value: any) => {
    setItemConfigs((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] || { discount_type: "percentage", discount_value: form.discountPercentage }),
        [field]: field === "discount_value" ? Number(value) : value,
      },
    }))
  }

  const handleEdit = (fs: FlashSale) => {
    setForm({
      id: fs.id,
      title: fs.title,
      description: fs.description || "",
      discountPercentage: fs.discountPercentage || 15,
      startsAt: fs.startsAt ? fs.startsAt.slice(0, 16) : "",
      expiresAt: fs.expiresAt ? fs.expiresAt.slice(0, 16) : "",
      is_active: fs.is_active !== undefined ? fs.is_active : true,
    })
    const pIds = fs.productIds || (fs.items || []).map((i) => i.product_id)
    setSelectedProductIds(pIds)

    const configs: Record<string, { discount_type: "percentage" | "fixed"; discount_value: number }> = {}
    if (fs.items && Array.isArray(fs.items)) {
      for (const item of fs.items) {
        configs[item.product_id] = {
          discount_type: item.discount_type || "percentage",
          discount_value: item.discount_value || fs.discountPercentage || 15,
        }
      }
    } else {
      for (const id of pIds) {
        configs[id] = { discount_type: "percentage", discount_value: fs.discountPercentage || 15 }
      }
    }
    setItemConfigs(configs)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus Flash Sale ini?")) return
    try {
      const res = await fetch(`/admin/flash-sales/${id}`, { method: "DELETE" })
      let success = res.ok
      if (!success) {
        const resQuery = await fetch(`/admin/flash-sales?id=${id}`, { method: "DELETE" })
        success = resQuery.ok
        if (!success) {
          const errorData = await resQuery.json().catch(() => ({}))
          toast.error(errorData.error || "Gagal menghapus Flash Sale")
          return
        }
      }
      toast.success("Flash Sale berhasil dihapus")
      if (form.id === id) {
        setForm({
          id: "",
          title: "",
          description: "",
          discountPercentage: 15,
          startsAt: "",
          expiresAt: "",
          is_active: true,
        })
        setSelectedProductIds([])
        setItemConfigs({})
      }
      loadData()
    } catch (e) {
      toast.error("Error menghapus Flash Sale")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const items = selectedProductIds.map((productId) => ({
        product_id: productId,
        discount_type: itemConfigs[productId]?.discount_type || "percentage",
        discount_value: Number(itemConfigs[productId]?.discount_value ?? form.discountPercentage ?? 15),
      }))

      const payload = {
        ...form,
        productIds: selectedProductIds,
        items,
      }

      const res = await fetch("/admin/flash-sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        toast.success("Flash Sale berhasil disimpan")
        setForm({
          id: "",
          title: "",
          description: "",
          discountPercentage: 15,
          startsAt: "",
          expiresAt: "",
          is_active: true,
        })
        setSelectedProductIds([])
        setItemConfigs({})
        loadData()
      } else {
        toast.error("Gagal menyimpan Flash Sale")
      }
    } catch (err) {
      toast.error("Error menyimpan Flash Sale")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container className="divide-y p-6">
      <div className="pb-4">
        <Heading level="h1">Manajemen Flash Sale & Promo</Heading>
        <p className="text-ui-fg-subtle text-small-regular mt-1">
          Kelola edisi Flash Sale, pilih produk, dan tentukan potongan harga diskon persentase atau nominal tetap.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="py-6 space-y-5">
        <div className="grid grid-cols-1 medium:grid-cols-2 gap-4">
          <div>
            <label className="text-small font-medium">Judul Flash Sale</label>
            <Input name="title" value={form.title} onChange={handleChange} required className="mt-1" placeholder="Contoh: Flash Sale Tahun Baru" />
          </div>
          <div>
            <label className="text-small font-medium">Default Diskon Global (%)</label>
            <Input type="number" name="discountPercentage" value={form.discountPercentage} onChange={handleChange} required className="mt-1" />
          </div>
        </div>

        <div>
          <label className="text-small font-medium">Deskripsi</label>
          <Textarea name="description" value={form.description} onChange={handleChange} className="mt-1" placeholder="Keterangan singkat promo..." />
        </div>

        <div className="grid grid-cols-1 medium:grid-cols-2 gap-4">
          <div>
            <label className="text-small font-medium">Mulai (Starts At)</label>
            <Input type="datetime-local" name="startsAt" value={form.startsAt} onChange={handleChange} required className="mt-1" />
          </div>
          <div>
            <label className="text-small font-medium">Selesai (Expires At)</label>
            <Input type="datetime-local" name="expiresAt" value={form.expiresAt} onChange={handleChange} required className="mt-1" />
          </div>
        </div>

        <div className="flex items-center gap-x-2">
          <input type="checkbox" id="is_active" name="is_active" checked={form.is_active} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-ui-fg-interactive" />
          <label htmlFor="is_active" className="text-small font-medium cursor-pointer">Status Aktif (Tampilkan di Storefront)</label>
        </div>

        <div className="pt-4 border-t space-y-3">
          <Heading level="h2">Pilih Produk & Atur Diskon Promo ({selectedProductIds.length} dipilih)</Heading>
          <p className="text-small text-ui-fg-subtle">Centang produk yang ingin dimasukkan ke dalam Flash Sale ini dan atur diskon khusus per produk.</p>
          
          <div className="max-h-96 overflow-y-auto border border-ui-border-base rounded-lg p-3 space-y-3 bg-ui-bg-subtle text-ui-fg-base">
            {products.length === 0 ? (
              <p className="text-small text-ui-fg-muted">Tidak ada produk ditemukan di database.</p>
            ) : (
              products.map((p) => {
                const isSelected = selectedProductIds.includes(p.id)
                const config = itemConfigs[p.id] || { discount_type: "percentage", discount_value: form.discountPercentage }
                return (
                  <div key={p.id} className={`p-3 rounded-lg border flex flex-col small:flex-row items-start small:items-center justify-between gap-3 bg-ui-bg-base text-ui-fg-base ${isSelected ? 'border-ui-border-interactive shadow-sm' : 'border-ui-border-base'}`}>
                    <label className="flex items-center gap-x-3 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleProductToggle(p.id)}
                        className="h-4 w-4 rounded border-ui-border-base bg-ui-bg-field text-ui-fg-interactive"
                      />
                      <span className="font-medium text-small text-ui-fg-base">{p.title}</span>
                    </label>

                    {isSelected && (
                      <div className="flex items-center gap-x-2 w-full small:w-auto justify-end">
                        <select
                          value={config.discount_type}
                          onChange={(e) => handleItemConfigChange(p.id, "discount_type", e.target.value)}
                          className="h-9 px-2 text-xs border border-ui-border-base rounded bg-ui-bg-field text-ui-fg-base"
                        >
                          <option value="percentage" className="bg-ui-bg-base text-ui-fg-base">Diskon (%)</option>
                          <option value="fixed" className="bg-ui-bg-base text-ui-fg-base">Potongan (Rp)</option>
                        </select>
                        <Input
                          type="number"
                          value={config.discount_value}
                          onChange={(e) => handleItemConfigChange(p.id, "discount_value", e.target.value)}
                          className="w-24 h-9 text-xs"
                          placeholder="Nilai"
                        />
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>

        <div className="flex items-center gap-x-3 pt-2">
          <Button type="submit" isLoading={loading}>
            {form.id ? "Perbarui Flash Sale" : "Simpan Flash Sale Baru"}
          </Button>
          {form.id && (
            <Button type="button" variant="secondary" onClick={() => {
              setForm({ id: "", title: "", description: "", discountPercentage: 15, startsAt: "", expiresAt: "", is_active: true })
              setSelectedProductIds([])
              setItemConfigs({})
            }}>
              Batal Edit
            </Button>
          )}
        </div>
      </form>

      <div className="pt-6">
        <Heading level="h2" className="mb-4">Daftar Edisi Flash Sale</Heading>
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Judul</Table.HeaderCell>
              <Table.HeaderCell>Status</Table.HeaderCell>
              <Table.HeaderCell>Produk</Table.HeaderCell>
              <Table.HeaderCell>Mulai</Table.HeaderCell>
              <Table.HeaderCell>Selesai</Table.HeaderCell>
              <Table.HeaderCell className="text-right">Aksi</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {flashSales.length === 0 ? (
              <Table.Row>
                <Table.Cell colSpan={6} className="text-center text-ui-fg-muted py-6">Belum ada data Flash Sale.</Table.Cell>
              </Table.Row>
            ) : (
              flashSales.map((fs) => {
                const prodCount = (fs.productIds || []).length || (fs.items || []).length
                const isActive = fs.is_active !== false
                return (
                  <Table.Row key={fs.id}>
                    <Table.Cell className="font-semibold">{fs.title}</Table.Cell>
                    <Table.Cell>
                      <Badge color={isActive ? "green" : "grey"}>
                        {isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </Table.Cell>
                    <Table.Cell>{prodCount} produk</Table.Cell>
                    <Table.Cell>{fs.startsAt ? new Date(fs.startsAt).toLocaleString() : "-"}</Table.Cell>
                    <Table.Cell>{fs.expiresAt ? new Date(fs.expiresAt).toLocaleString() : "-"}</Table.Cell>
                    <Table.Cell className="text-right space-x-2">
                      <Button size="small" variant="secondary" onClick={() => handleEdit(fs)}>Edit</Button>
                      <Button size="small" variant="danger" onClick={() => handleDelete(fs.id)}>Hapus</Button>
                    </Table.Cell>
                  </Table.Row>
                )
              })
            )}
          </Table.Body>
        </Table>
      </div>
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Flash Sale",
  icon: undefined,
})

export default FlashSalesAdminPage
