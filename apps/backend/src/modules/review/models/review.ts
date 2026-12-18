import { model } from "@medusajs/framework/utils"

const Review = model.define("review", {
  id: model.id().primaryKey(),
  product_id: model.text(),
  order_id: model.text().nullable(),
  customer_id: model.text(),
  customer_name: model.text(),
  rating: model.number(),
  comment: model.text().nullable(),
})

export default Review
