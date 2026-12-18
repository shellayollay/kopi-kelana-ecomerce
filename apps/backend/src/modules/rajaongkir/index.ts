
import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import RajaOngkirFulfillmentService from "./service"
import validateOptions from "./loaders/validate-options"

export default ModuleProvider(Modules.FULFILLMENT, {
  services: [RajaOngkirFulfillmentService],
  loaders: [validateOptions],
})
