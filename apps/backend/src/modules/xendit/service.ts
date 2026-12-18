import {
  AbstractPaymentProvider,
  MedusaError,
} from "@medusajs/framework/utils"
import type {
  PaymentProviderContext,
  PaymentProviderSessionResponse,
  UpdatePaymentDataDTO,
  Logger,
} from "@medusajs/framework/types"

type Options = {
  apiKey?: string
  baseUrl?: string
  webhookToken?: string
}

type InjectedDependencies = {
  logger: Logger
}

class XenditPaymentProviderService extends AbstractPaymentProvider {
  static identifier = "xendit"

  protected logger_: Logger
  protected options_: Options

  constructor({ logger }: InjectedDependencies, options: Options) {
    super({ logger }, options)
    this.logger_ = logger
    this.options_ = options
  }

  protected baseUrl(): string {
    return (this.options_.baseUrl || process.env.XENDIT_BASE_URL || "https://api.xendit.co").replace(/\/+$/, "")
  }

  protected apiKey(): string {
    return this.options_.apiKey || process.env.XENDIT_SECRET_KEY || ""
  }

  async initiatePayment(
    context: PaymentProviderContext
  ): Promise<PaymentProviderSessionResponse> {
    const { amount, currency_code, resource_id, email, customer, billing_address, shipping_address } = context as any

    const externalId = `medusa_${resource_id}_${Date.now()}`
    const amountNum = Math.round(Number(amount))
    const storeUrl = process.env.STORE_CORS?.split(",")[0] || "http://localhost:8000"

    const givenNames = customer?.first_name || shipping_address?.first_name || billing_address?.first_name || "Customer"
    const surname = customer?.last_name || shipping_address?.last_name || billing_address?.last_name || givenNames || "-"
    const phone = customer?.phone || shipping_address?.phone || billing_address?.phone

    const customerObj: Record<string, any> = {
      given_names: givenNames,
      surname: surname,
      email: email || customer?.email || shipping_address?.email || billing_address?.email || "customer@example.com",
    }

    if (phone) {
      customerObj.mobile_number = phone
    }

    const payload = {
      external_id: externalId,
      amount: amountNum,
      currency: currency_code?.toUpperCase() || "IDR",
      payer_email: customerObj.email,
      description: `Order Payment for ${resource_id}`,
      customer: customerObj,
      success_redirect_url: `${storeUrl}/id/account/orders`,
      failure_redirect_url: `${storeUrl}/checkout`,
    }

    try {
      const response = await fetch(`${this.baseUrl()}/v2/invoices`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(this.apiKey() + ":").toString("base64")}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errText = await response.text()
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `Xendit create invoice failed: ${response.status} - ${errText}`
        )
      }

      const invoice = (await response.json()) as any

            return {
        data: {
          id: invoice.id,
          external_id: invoice.external_id,
          invoice_url: invoice.invoice_url,
          status: invoice.status,
          expiry_date: invoice.expiry_date,
          amount: Math.round(Number(invoice.amount ?? amountNum)),
          currency_code: currency_code?.toUpperCase() || "IDR",
          resource_id,
          email: customerObj.email,
        },
      }
    } catch (error: any) {
      this.logger_?.error?.(`Xendit initiatePayment error: ${error.message}`)
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Xendit payment initiation failed: ${error.message}`
      )
    }
  }

    async authorizePayment(
    paymentSessionData: Record<string, unknown>
  ): Promise<{ status: string; data: Record<string, unknown> }> {
    const invoiceId = paymentSessionData.id as string | undefined
    const invoiceUrl = paymentSessionData.invoice_url as string | undefined
    const expectedAmount =
      paymentSessionData.amount !== undefined
        ? Math.round(Number(paymentSessionData.amount))
        : undefined
    const currencyCode = (paymentSessionData.currency_code as string) || "IDR"
    const resourceId =
      (paymentSessionData.resource_id as string) || `order_${Date.now()}`
    const payerEmail =
      (paymentSessionData.email as string) || "customer@example.com"

    if (invoiceId && invoiceUrl) {
      const checkRes = await fetch(`${this.baseUrl()}/v2/invoices/${invoiceId}`, {
        headers: {
          Authorization: `Basic ${Buffer.from(this.apiKey() + ":").toString("base64")}`,
          Accept: "application/json",
        },
      })

      if (checkRes.ok) {
        const invoice = (await checkRes.json()) as any
        const remoteAmount = Math.round(Number(invoice.amount ?? 0))
        const amountMatches =
          expectedAmount === undefined ||
          expectedAmount <= 0 ||
          remoteAmount === expectedAmount

        if (amountMatches && invoice.status !== "EXPIRED") {
          return {
            status: "authorized",
            data: {
              ...paymentSessionData,
              id: invoice.id,
              external_id: invoice.external_id,
              status: invoice.status,
              invoice_url: invoice.invoice_url || invoiceUrl,
              expiry_date: invoice.expiry_date,
              amount: remoteAmount,
            },
          }
        }
      }
    }

    if (expectedAmount && expectedAmount > 0) {
      if (invoiceId) {
        await this.cancelPayment(paymentSessionData)
      }

      const storeUrl =
        process.env.STORE_CORS?.split(",")[0] || "http://localhost:8000"
      const createRes = await fetch(`${this.baseUrl()}/v2/invoices`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(this.apiKey() + ":").toString("base64")}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          external_id: `medusa_${resourceId}_${Date.now()}`,
          amount: expectedAmount,
          currency: currencyCode.toUpperCase(),
          payer_email: payerEmail,
          description: `Order Payment for ${resourceId}`,
          success_redirect_url: `${storeUrl}/id/order/${resourceId}/confirmed`,
          failure_redirect_url: `${storeUrl}/checkout`,
        }),
      })

      if (!createRes.ok) {
        const errText = await createRes.text()
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `Xendit re-create invoice failed: ${createRes.status} - ${errText}`
        )
      }

      const fresh = (await createRes.json()) as any
      return {
        status: "authorized",
        data: {
          ...paymentSessionData,
          id: fresh.id,
          external_id: fresh.external_id,
          invoice_url: fresh.invoice_url,
          status: fresh.status,
          expiry_date: fresh.expiry_date,
          amount: Math.round(Number(fresh.amount ?? expectedAmount)),
        },
      }
    }

    return {
      status: "authorized",
      data: {
        ...paymentSessionData,
        invoice_url: invoiceUrl,
        amount: expectedAmount,
      },
    }
  }

  async cancelPayment(
    paymentSessionData: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    const invoiceId = paymentSessionData.id as string
    if (invoiceId) {
      try {
        await fetch(`${this.baseUrl()}/v2/invoices/${invoiceId}/expire`, {
          method: "POST",
          headers: {
            Authorization: `Basic ${Buffer.from(this.apiKey() + ":").toString("base64")}`,
            Accept: "application/json",
          },
        })
      } catch (e) {}
    }
    return paymentSessionData
  }

  async capturePayment(
    paymentSessionData: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    return paymentSessionData
  }

  async refundPayment(
    paymentSessionData: Record<string, unknown>,
    _amount: number
  ): Promise<Record<string, unknown>> {
    return paymentSessionData
  }

  async retrievePayment(
    paymentSessionData: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    return paymentSessionData
  }

  async updatePayment(
    input: UpdatePaymentDataDTO
  ): Promise<PaymentProviderSessionResponse> {
    const { data, amount, currency_code, context } = input as any
    const currentAmount = Math.round(Number(amount))
    const storedAmount = data?.amount !== undefined ? Math.round(Number(data.amount)) : null

    if (storedAmount === currentAmount && data?.id && data?.invoice_url) {
      return {
        data: data as Record<string, unknown>,
      }
    }

    if (data?.id) {
      try {
        await fetch(`${this.baseUrl()}/v2/invoices/${data.id}/expire`, {
          method: "POST",
          headers: {
            Authorization: `Basic ${Buffer.from(this.apiKey() + ":").toString("base64")}`,
            Accept: "application/json",
          },
        })
      } catch (e) {}
    }

    const result = await this.initiatePayment({
      ...(context || {}),
      ...(input || {}),
      amount: currentAmount,
      currency_code: currency_code || (data?.currency_code as string) || "IDR",
      resource_id: (input as any).resource_id || data?.resource_id || (context as any)?.resource_id,
    })

    if (result.data) {
      result.data.amount = currentAmount
    }

    return result
  }

  async deletePayment(
    paymentSessionData: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    return this.cancelPayment(paymentSessionData)
  }

  async getWebhookActionAndData(
    payload: Record<string, unknown>
  ): Promise<{ action: string; data: Record<string, unknown> }> {
    const status = payload.status as string
    if (status === "PAID" || status === "SETTLED") {
      return {
        action: "captured",
        data: {
          session_data: payload,
          amount: payload.amount,
        },
      }
    }

    return {
      action: "not_supported",
      data: payload,
    }
  }

    async getPaymentStatus(
    input: Record<string, unknown>
  ): Promise<any> {
    const raw = input as any
    const layer1 = raw?.data && typeof raw.data === "object" ? raw.data : raw
    const data =
      layer1?.data && typeof layer1.data === "object" ? layer1.data : layer1

    const invoiceId = data?.id as string | undefined
    let status = String(data?.status || "").toUpperCase()

    if (invoiceId && status !== "PAID" && status !== "SETTLED") {
      try {
        const res = await fetch(`${this.baseUrl()}/v2/invoices/${invoiceId}`, {
          headers: {
            Authorization: `Basic ${Buffer.from(this.apiKey() + ":").toString("base64")}`,
            Accept: "application/json",
          },
        })
        if (res.ok) {
          const invoice = (await res.json()) as any
          status = String(invoice.status || status).toUpperCase()
        }
      } catch {
        // pakai status terakhir yang tersimpan jika gagal menghubungi Xendit
      }
    }

    if (status === "PAID" || status === "SETTLED") return "captured"
    if (status === "EXPIRED") return "canceled"
    if (status === "PENDING") return "authorized"
    return "pending"
  }
}

export default XenditPaymentProviderService
