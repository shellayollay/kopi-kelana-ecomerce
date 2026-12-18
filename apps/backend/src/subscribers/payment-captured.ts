import {
  type SubscriberConfig,
  type SubscriberArgs,
} from "@medusajs/framework"
import { logEmail } from "../services/email-service"

export default async function paymentCapturedHandler({
  event,
}: SubscriberArgs<{ id: string }>) {
  const paymentId = event.data.id
  console.log("Payment captured event received for Payment ID:", paymentId)

  try {
    logEmail({
      to: "customer@example.com",
      subject: "Pembayaran Diterima - Kopi Kelana",
      body: `Pembayaran untuk transaksi ${paymentId} telah berhasil dikonfirmasi dan diterima.`,
      type: "payment_captured",
      status: "sent",
    })
  } catch (error) {
    console.error("Error in paymentCapturedHandler email notification:", error)
  }
}

export const config: SubscriberConfig = {
  event: "payment.captured",
}
