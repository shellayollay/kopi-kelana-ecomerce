import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const { id } = req.params
    if (!id) {
      return res.status(400).json({ message: "Missing order ID" })
    }

    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
    const { data: orders } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "email",
        "status",
        "payment_status",
        "total",
        "currency_code",
        "metadata",
        "payment_collections.*",
        "payment_collections.payments.*",
        "payment_collections.payment_sessions.*",
      ],
      filters: {
        id,
      },
    })

    const order = orders?.[0]
    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    // Search for existing invoice URL across payment_collections (payments / sessions) and metadata
    const paymentCollections = (order.payment_collections as any[] | undefined) || []
    let existingUrl: string | undefined = undefined

    if (order.metadata) {
      const meta = order.metadata as Record<string, any>
      existingUrl = meta.invoice_url || meta.invoiceUrl || meta.checkout_url || meta.payment_link || meta.xendit_invoice_url
    }

    if (!existingUrl) {
      for (const pc of paymentCollections) {
        const items = [...(pc.payment_sessions || []), ...(pc.payments || [])]
        for (const item of items) {
          const data = item.data as Record<string, any> | undefined
          const url = data?.invoice_url || data?.invoiceUrl || data?.checkout_url || data?.payment_link || item.invoice_url || item.invoiceUrl
          if (url && typeof url === "string" && url.startsWith("http")) {
            existingUrl = url
            break
          }
        }
        if (existingUrl) break
      }
    }

    if (existingUrl) {
      return res.json({ success: true, invoice_url: existingUrl })
    }

    // If total is 0 or already paid/captured, no invoice needed
    const isPaid = order.payment_status === "captured" || order.payment_status === "paid"
    if (isPaid || Number(order.total || 0) <= 0) {
      return res.json({ success: true, invoice_url: null, message: "Order is already paid or total is zero" })
    }

    // Create new Xendit invoice
    const apiKey = process.env.XENDIT_SECRET_KEY
    const baseUrl = (process.env.XENDIT_BASE_URL || "https://api.xendit.co").replace(/\/+$/, "")
    const storeUrl = process.env.STORE_CORS?.split(",")[0] || "http://localhost:8000"

    const externalId = `medusa_${order.id}_${Date.now()}`
    const amountNum = Math.round(Number(order.total))

    if (!apiKey) {
      return res.json({
        success: true,
        invoice_url: `${storeUrl}/id/order/${order.id}/confirmed`,
        external_id: externalId,
        amount: amountNum,
      })
    }

    const payload = {
      external_id: externalId,
      amount: amountNum,
      currency: (order.currency_code || "IDR").toUpperCase(),
      payer_email: order.email || "customer@example.com",
      description: `Order Payment for ${order.display_id || order.id}`,
      success_redirect_url: `${storeUrl}/id/order/${order.id}/confirmed`,
      failure_redirect_url: `${storeUrl}/checkout`,
    }

    const response = await fetch(`${baseUrl}/v2/invoices`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(apiKey + ":").toString("base64")}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errText = await response.text()
      return res.status(400).json({ message: `Xendit invoice creation failed: ${errText}` })
    }

    const invoice = (await response.json()) as any

    return res.json({
      success: true,
      invoice_url: invoice.invoice_url,
      external_id: invoice.external_id,
      id: invoice.id,
      status: invoice.status,
    })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}
