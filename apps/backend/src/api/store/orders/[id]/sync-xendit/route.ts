import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { capturePaymentWorkflow } from "@medusajs/medusa/core-flows"

function unwrap(raw: any): Record<string, any> {
  if (!raw || typeof raw !== "object") return {}
  const l1 = raw.data && typeof raw.data === "object" ? raw.data : raw
  const l2 = l1.data && typeof l1.data === "object" ? l1.data : l1
  return { ...raw, ...l1, ...l2 }
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const orderId = req.params.id
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data: orders } = await query.graph({
    entity: "order",
    fields: [
      "id",
      "payment_collections.id",
      "payment_collections.payments.id",
      "payment_collections.payments.provider_id",
      "payment_collections.payments.captured_at",
      "payment_collections.payments.data",
    ],
    filters: { id: orderId },
  })

  const order = orders?.[0] as any
  if (!order) {
    return res.status(404).json({ ok: false, message: "Order not found" })
  }

  const baseUrl = (
    process.env.XENDIT_BASE_URL || "https://xendit.co"
  ).replace(/\/+$/, "")
  const apiKey = process.env.XENDIT_SECRET_KEY || ""
  const auth = `Basic ${Buffer.from(`${apiKey}:`).toString("base64")}`

    for (const pc of order.payment_collections || []) {
    for (const payment of pc.payments || []) {
      if (payment.captured_at) {
        return res.json({ ok: true, status: "captured", already: true })
      }

      const d = unwrap(payment.data)
      const invoiceId = d.id as string | undefined
      if (!invoiceId) continue

      const xenditRes = await fetch(`${baseUrl}/v2/invoices/${invoiceId}`, {
        headers: { Authorization: auth, Accept: "application/json" },
      })
      if (!xenditRes.ok) continue

      const invoice = (await xenditRes.json()) as any
      const remoteStatus = String(invoice.status || "").toUpperCase()

      if (remoteStatus === "PAID" || remoteStatus === "SETTLED") {
        await capturePaymentWorkflow(req.scope).run({
          input: { payment_id: payment.id },
        })
        return res.json({
          ok: true,
          status: "captured",
          xendit_status: remoteStatus,
        })
      }

      if (remoteStatus === "EXPIRED") {
        return res.json({
          ok: true,
          status: "expired",
          xendit_status: remoteStatus,
        })
      }

      return res.json({ ok: true, status: "unpaid", xendit_status: remoteStatus })
    }
  }

  return res.json({ ok: true, status: "no_invoice" })
}
