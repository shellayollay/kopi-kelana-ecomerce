import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { activateVipForCustomer } from "../../vip/subscribe/route"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const callbackToken = req.headers["x-callback-token"]
    const expectedToken = process.env.XENDIT_WEBHOOK_TOKEN

    if (expectedToken && callbackToken !== expectedToken) {
      return res.status(401).json({ message: "Invalid Xendit callback token" })
    }

    const payload = req.body as any
    const status = payload.status
    const externalId = payload.external_id
    const invoiceId = payload.id

    if (!externalId && !invoiceId) {
      return res.status(400).json({ message: "Missing external_id or id in webhook payload" })
    }

    if (status === "PAID" || status === "SETTLED") {
      const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER)

      if (externalId && externalId.startsWith("vip__")) {
        const parts = externalId.split("__")
        let customerIdOrEmail = parts[1]
        let plan = parts[2] || "monthly"

        let targetEmail = customerIdOrEmail
        if (customerIdOrEmail && customerIdOrEmail.startsWith("cus_")) {
          try {
            const customerModuleService = req.scope.resolve(Modules.CUSTOMER)
            const cust = await customerModuleService.retrieveCustomer(customerIdOrEmail).catch(() => null)
            if (cust?.email) {
              targetEmail = cust.email
            }
          } catch (e) {}
        }

        if (targetEmail) {
          await activateVipForCustomer(req.scope, targetEmail, plan, externalId)
          logger.info(`Successfully activated VIP for ${targetEmail} via Xendit webhook external_id: ${externalId}`)
        }
      } else {
        const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
        const paymentModuleService = req.scope.resolve(Modules.PAYMENT)

        const { data: payments } = await query.graph({
          entity: "payment",
          fields: ["id", "amount", "payment_collection_id", "data"],
        })

        const payment = payments.find((p: any) => {
          const data = p.data || {}
          return data.external_id === externalId || data.id === invoiceId
        })

        if (payment) {
          await paymentModuleService.capturePayment({
            payment_id: payment.id,
            amount: payment.amount,
          })
          logger.info(`Successfully captured Xendit payment ${payment.id} for invoice ${invoiceId}`)
        } else {
          logger.warn(`Payment not found for Xendit external_id: ${externalId}, invoice_id: ${invoiceId}`)
        }
      }
    }

    return res.json({ received: true })
  } catch (error: any) {
    return res.status(500).json({ message: error.message || "Internal server error" })
  }
}
