import {
  AbstractFulfillmentProviderService,
  MedusaError,
} from "@medusajs/framework/utils"
import type {
  CalculateShippingOptionPriceDTO,
  CalculatedShippingOptionPrice,
  CreateFulfillmentResult,
  CreateShippingOptionDTO,
  FulfillmentOption,
  Logger,
  ValidateFulfillmentDataContext,
} from "@medusajs/framework/types"

type Options = {
  apiKey?: string
  baseUrl?: string
  originId?: string
  couriers?: string[]
  defaultWeight?: number
  price?: "lowest" | "highest"
  fallbackAmount?: number
}

type InjectedDependencies = {
  logger: Logger
}

type RajaOngkirCost = {
  code?: string
  service?: string
  cost?: unknown
  etd?: string
}

type RajaOngkirDestination = {
  id?: string | number
  subdistrict_id?: string | number
}

const DEFAULT_COURIERS = [
  "jne",
  "tiki",
  "pos",
  "jnt",
  "sicepat",
  "ide",
  "anteraja",
]

const COURIER_NAMES: Record<string, string> = {
  jne: "JNE",
  tiki: "Tiki",
  pos: "Pos Indonesia",
  jnt: "J&T Express",
  sicepat: "SiCepat",
  ide: "ID Express",
  anteraja: "AnterAja",
  sap: "SAP Express",
  gokil: "Gokil Express",
  lion: "Lion Parcel",
  ninja: "Ninja Xpress",
  wahana: "Wahana Express",
  rex: "REX",
  rpx: "RPX",
  dse: "DSE",
  ncs: "NCS",
  cne: "CNE",
}

const toNumber = (value: unknown): number => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0
  }

  if (typeof value === "string") {
    const cleaned = value.replace(/[^\d.,-]/g, "")
    const normalized = cleaned.includes(",")
      ? cleaned.replace(/\./g, "").replace(",", ".")
      : cleaned.replace(/\.(?=\d{3}(\D|$))/g, "")
    const parsed = Number(normalized)
    return Number.isFinite(parsed) ? parsed : 0
  }

  if (value && typeof value === "object" && "value" in value) {
    return toNumber((value as { value: unknown }).value)
  }

  return 0
}

const asRecord = (value: unknown): Record<string, unknown> => {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {}
}

class RajaOngkirFulfillmentService extends AbstractFulfillmentProviderService {
  static identifier = "rajaongkir"

  protected logger_: Logger
  protected options_: Options

  constructor({ logger }: InjectedDependencies, options: Options) {
    super()

    this.logger_ = logger
    this.options_ = options
  }

  async getFulfillmentOptions(): Promise<FulfillmentOption[]> {
    return (this.options_.couriers ?? DEFAULT_COURIERS).map((courier) => ({
      id: courier,
      name: COURIER_NAMES[courier] ?? courier.toUpperCase(),
      courier,
    }))
  }

  async validateOption(data: Record<string, unknown>): Promise<boolean> {
    const courier = this.resolveCourier(data, {})
    return Boolean(courier && (this.options_.couriers ?? DEFAULT_COURIERS).includes(courier))
  }

  async validateFulfillmentData(
    optionData: Record<string, unknown>,
    data: Record<string, unknown>,
    _context: ValidateFulfillmentDataContext
  ): Promise<Record<string, unknown>> {
    const merged = { ...optionData, ...data }
    const courier = this.resolveCourier(optionData, data)

    if (!courier || !(this.options_.couriers ?? DEFAULT_COURIERS).includes(courier)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Unsupported RajaOngkir courier"
      )
    }

    return { ...merged, courier }
  }

  async canCalculate(_data: CreateShippingOptionDTO): Promise<boolean> {
    return Boolean(this.options_.apiKey)
  }

  async calculatePrice(
    optionData: CalculateShippingOptionPriceDTO["optionData"],
    data: CalculateShippingOptionPriceDTO["data"],
    context: CalculateShippingOptionPriceDTO["context"]
  ): Promise<CalculatedShippingOptionPrice> {
    try {
      const courier = this.resolveCourier(optionData as Record<string, unknown>, data as Record<string, unknown>)

      if (!courier) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          "RajaOngkir courier is missing"
        )
      }

      const origin = this.resolveOrigin(optionData as Record<string, unknown>, data as Record<string, unknown>)
      const destination = await this.resolveDestination(
        optionData as Record<string, unknown>,
        data as Record<string, unknown>,
        context
      )
      const weight = this.resolveWeight(
        optionData as Record<string, unknown>,
        data as Record<string, unknown>,
        context
      )
      const costs = await this.requestCosts({ origin, destination, weight, courier })
      const amount = this.pickCost(costs)

      if (amount > 0) {
        return {
          calculated_amount: amount,
          is_calculated_price_tax_inclusive: true,
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error"
      this.logger_?.warn?.(`RajaOngkir rate lookup failed: ${message}`)
    }

    return {
      calculated_amount: this.options_.fallbackAmount ?? 0,
      is_calculated_price_tax_inclusive: true,
    }
  }

  async createFulfillment(
    data: Record<string, unknown>,
    items: unknown[],
    order: Record<string, unknown> | undefined,
    fulfillment: Record<string, unknown>,
    _additionalData?: Record<string, unknown>
  ): Promise<CreateFulfillmentResult> {
    return {
      data: {
        ...data,
        provider: this.getIdentifier(),
        order_id: order?.id ?? null,
        fulfillment_id: fulfillment.id ?? null,
        item_count: items.length,
      },
      labels: [],
    }
  }

  async cancelFulfillment(data: Record<string, unknown>): Promise<any> {
    return { data }
  }

  async getFulfillmentDocuments(_data: Record<string, unknown>): Promise<never[]> {
    return []
  }

  async createReturnFulfillment(
    fulfillment: Record<string, unknown>
  ): Promise<CreateFulfillmentResult> {
    return {
      data: { ...fulfillment, provider: this.getIdentifier() },
      labels: [],
    }
  }

  async getReturnDocuments(_data: Record<string, unknown>): Promise<never[]> {
    return []
  }

  async getShipmentDocuments(_data: Record<string, unknown>): Promise<never[]> {
    return []
  }

  async retrieveDocuments(
    _fulfillmentData: Record<string, unknown>,
    _documentType: string
  ): Promise<void> {
    return
  }

  private headers(): Record<string, string> {
    return {
      key: this.options_.apiKey ?? "",
      Accept: "application/json",
    }
  }

  private baseUrl(): string {
    return (this.options_.baseUrl ?? "https://rajaongkir.komerce.id/api/v1").replace(/\/+$/, "")
  }

  private resolveCourier(
    optionData: Record<string, unknown>,
    data: Record<string, unknown>
  ): string | undefined {
    const courier = data.courier ?? optionData.courier ?? data.id ?? optionData.id
    return typeof courier === "string" ? courier.toLowerCase() : undefined
  }

  private resolveOrigin(
    optionData: Record<string, unknown>,
    data: Record<string, unknown>
  ): string {
    const origin = data.origin_id ?? optionData.origin_id ?? this.options_.originId

    if (origin === undefined || origin === null || origin === "") {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "RajaOngkir origin ID is required"
      )
    }

    return String(origin)
  }

  private async resolveDestination(
    optionData: Record<string, unknown>,
    data: Record<string, unknown>,
    context: CalculateShippingOptionPriceDTO["context"]
  ): Promise<string> {
    const explicit = data.destination_id ?? data.subdistrict_id ?? optionData.destination_id

    if (explicit !== undefined && explicit !== null && explicit !== "") {
      return String(explicit)
    }

    const address = asRecord((context as Record<string, unknown>).shipping_address)
    const addressMetadata = asRecord(address.metadata)
    const explicitMetaDest = addressMetadata.destination_id ?? addressMetadata.subdistrict_id
    if (explicitMetaDest !== undefined && explicitMetaDest !== null && explicitMetaDest !== "") {
      return String(explicitMetaDest)
    }

    const postalCode = address.postal_code

    if (typeof postalCode !== "string" || !postalCode.trim()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "RajaOngkir destination is required"
      )
    }

    const params = new URLSearchParams({
      search: postalCode.trim(),
      limit: "1",
    })
    const response = await fetch(
      `${this.baseUrl()}/destination/domestic-destination?${params.toString()}`,
      { headers: this.headers() }
    )

    if (!response.ok) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `RajaOngkir destination lookup failed: ${response.status}`
      )
    }

    const payload = asRecord(await response.json()) as {
      meta?: { status?: boolean; message?: string }
      data?: RajaOngkirDestination[]
    }

    if (payload.meta?.status === false) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        payload.meta.message ?? "RajaOngkir destination lookup failed"
      )
    }

    const destination = payload.data?.[0]
    const id = destination?.id ?? destination?.subdistrict_id

    if (id === undefined || id === null || id === "") {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "RajaOngkir destination was not found"
      )
    }

    return String(id)
  }

  private resolveWeight(
    optionData: Record<string, unknown>,
    data: Record<string, unknown>,
    context: CalculateShippingOptionPriceDTO["context"]
  ): number {
    const explicit = toNumber(data.weight ?? optionData.weight)

    if (explicit > 0) {
      return Math.round(explicit)
    }

    const defaultWeight = this.options_.defaultWeight ?? 1000
    const items = Array.isArray((context as Record<string, unknown>).items)
      ? ((context as Record<string, unknown>).items as Record<string, unknown>[])
      : []

    const total = items.reduce((sum, item) => {
      if (item.requires_shipping === false) {
        return sum
      }

      const quantity = toNumber(item.quantity) || 1
      const variant = asRecord(item.variant)
      const itemWeight = toNumber(variant.weight) || defaultWeight

      return sum + quantity * itemWeight
    }, 0)

    return Math.max(defaultWeight, Math.round(total))
  }

  private async requestCosts(input: {
    origin: string
    destination: string
    weight: number
    courier: string
  }): Promise<RajaOngkirCost[]> {
    const body = new URLSearchParams({
      origin: input.origin,
      destination: input.destination,
      weight: String(input.weight),
      courier: input.courier,
      price: this.options_.price ?? "lowest",
    })

    const response = await fetch(`${this.baseUrl()}/calculate/domestic-cost`, {
      method: "POST",
      headers: {
        ...this.headers(),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    })

    if (!response.ok) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `RajaOngkir cost request failed: ${response.status}`
      )
    }

    const payload = asRecord(await response.json()) as {
      meta?: { status?: boolean; message?: string }
      data?: RajaOngkirCost[]
    }

    if (payload.meta?.status === false) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        payload.meta.message ?? "RajaOngkir cost request failed"
      )
    }

    return payload.data ?? []
  }

  private pickCost(costs: RajaOngkirCost[]): number {
    const amounts = costs
      .map((cost) => toNumber(cost.cost))
      .filter((amount) => amount > 0)

    if (!amounts.length) {
      return 0
    }

    return this.options_.price === "highest"
      ? Math.max(...amounts)
      : Math.min(...amounts)
  }
}

export default RajaOngkirFulfillmentService
