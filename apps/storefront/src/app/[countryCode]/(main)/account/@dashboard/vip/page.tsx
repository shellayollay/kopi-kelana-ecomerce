import { retrieveCustomer } from "@lib/data/customer"
import { getAuthHeaders } from "@lib/data/cookies"
import VipDashboardClient from "./vip-client"

export default async function VipPage() {
  const customer = await retrieveCustomer().catch(() => null)
  const authHeaders = await getAuthHeaders()
  const fullName = [customer?.first_name, customer?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim()

  return (
    <VipDashboardClient
      customerEmail={customer?.email || ""}
      customerName={fullName || customer?.email?.split("@")[0] || ""}
      authorization={authHeaders.authorization || ""}
    />
  )
}
