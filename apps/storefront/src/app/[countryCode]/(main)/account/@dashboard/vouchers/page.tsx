import { retrieveCustomer } from "@lib/data/customer"
import { getAuthHeaders } from "@lib/data/cookies"
import VouchersClient from "./vouchers-client"

export default async function VouchersPage() {
  const customer = await retrieveCustomer().catch(() => null)
  const authHeaders = await getAuthHeaders()
  return (
    <VouchersClient
      customerEmail={customer?.email || ""}
      authorization={authHeaders.authorization || ""}
    />
  )
}
