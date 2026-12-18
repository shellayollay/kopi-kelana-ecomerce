import { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { logEmail } from "../services/email-service"

export default async function abandonedCartJob(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const cartModuleService = container.resolve(Modules.CART)

  try {
    const { data: carts } = await query.graph({
      entity: "cart",
      fields: [
        "id",
        "email",
        "updated_at",
        "completed_at",
        "total",
        "currency_code",
        "metadata",
        "items.*",
        "items.variant.*",
        "items.product.*",
      ],
    })

    const now = new Date().getTime()
    const oneHourAgo = now - 60 * 60 * 1000

    for (const cart of carts as any[]) {
      const items = cart.items || []
      const metadata = cart.metadata || {}

      if (
        !cart.completed_at &&
        cart.email &&
        cart.updated_at &&
        items.length > 0 &&
        !metadata.abandoned_cart_email_sent_at
      ) {
        const updatedAtTime = new Date(cart.updated_at).getTime()
        // If cart was updated more than 1 hour ago and not completed
        if (updatedAtTime < oneHourAgo) {
          logEmail({
            to: cart.email,
            type: "abandoned_cart",
            cart,
            status: "sent",
          })

          await cartModuleService.updateCarts(cart.id, {
            metadata: {
              ...metadata,
              abandoned_cart_email_sent_at: new Date().toISOString(),
            },
          })
        }
      }
    }

    logger.info("Abandoned cart job executed successfully.")
  } catch (error: any) {
    logger.error(`Abandoned cart job error: ${error.message}`)
  }
}

export const config = {
  name: "abandoned-cart-reminder",
  schedule: "0 * * * *", // Every hour
}
