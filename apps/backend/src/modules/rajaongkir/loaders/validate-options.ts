import type { ProviderLoaderOptions } from "@medusajs/framework/types"

type Options = {
  apiKey?: string
  originId?: string
}

export default async function validateOptions({
  options,
  logger,
}: ProviderLoaderOptions<Options>): Promise<void> {
  if (!options?.apiKey) {
    logger?.warn?.(
      "RajaOngkir: API key is not configured. Rate calculations will be disabled."
    )
  }
}

