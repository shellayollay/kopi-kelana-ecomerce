import type { Logger } from "@medusajs/framework/types"
import RajaOngkirFulfillmentService from "../service"

const jsonResponse = (data: unknown, ok = true): Response => {
  return {
    ok,
    status: ok ? 200 : 500,
    json: async () => data,
  } as Response
}

describe("RajaOngkirFulfillmentService", () => {
  const originalFetch = global.fetch

  afterEach(() => {
    global.fetch = originalFetch
    jest.restoreAllMocks()
  })

  const createService = (warn = jest.fn()) => {
    const logger = { warn, error: jest.fn() } as unknown as Logger

    return new RajaOngkirFulfillmentService(
      { logger },
      {
        apiKey: "test-key",
        originId: "31555",
        couriers: ["jne", "tiki"],
        fallbackAmount: 9000,
      }
    )
  }

  it("exposes configured couriers as fulfillment options", async () => {
    const service = createService()
    const options = await service.getFulfillmentOptions()

    expect(options.map((option) => option.id)).toEqual(["jne", "tiki"])
  })

  it("calculates the lowest cost from RajaOngkir", async () => {
    global.fetch = jest.fn().mockResolvedValue(
      jsonResponse({
        meta: { status: true },
        data: [{ cost: "Rp12.000" }, { cost: "Rp9.000" }],
      })
    ) as typeof fetch

    const result = await createService().calculatePrice(
      { id: "jne" } as never,
      { destination_id: "68423", weight: 1000 } as never,
      { items: [] } as never
    )

    expect(result).toEqual({
      calculated_amount: 9000,
      is_calculated_price_tax_inclusive: true,
    })

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0]
    expect(url).toContain("/calculate/domestic-cost")
    expect(String(init.body)).toContain("courier=jne")
    expect(init.headers.key).toBe("test-key")
  })

  it("resolves destination from the shipping postal code", async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(jsonResponse({ data: [{ id: 68423 }] }))
      .mockResolvedValueOnce(jsonResponse({ data: [{ cost: 15000 }] }))

    global.fetch = fetchMock as typeof fetch

    const result = await createService().calculatePrice(
      { id: "tiki" } as never,
      {} as never,
      {
        shipping_address: { postal_code: "12345" },
        items: [],
      } as never
    )

    expect(result.calculated_amount).toBe(15000)
    expect(String(fetchMock.mock.calls[0][0])).toContain(
      "destination/domestic-destination?search=12345"
    )
  })

  it("falls back instead of blocking checkout when RajaOngkir fails", async () => {
    const warn = jest.fn()
    global.fetch = jest.fn().mockRejectedValue(new Error("offline")) as typeof fetch

    const result = await createService(warn).calculatePrice(
      { id: "jne" } as never,
      { destination_id: "68423", weight: 1000 } as never,
      { items: [] } as never
    )

    expect(result.calculated_amount).toBe(9000)
    expect(warn).toHaveBeenCalled()
  })
})
