import { Metadata } from "next"

import FeaturedProducts from "@modules/home/components/featured-products"
import Hero from "@modules/home/components/hero"
import FlashSaleBanner from "@modules/home/components/flash-sale"
import { listCollections } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"
import { getFlashSales } from "@lib/data/flash-sales"

export const metadata: Metadata = {
  title: "Kopi Kelana - Biji Kopi Nusantara",
  description:
    "A performant frontend ecommerce starter template with Next.js 15 and Medusa.",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const [region, collections, flashSales] = await Promise.all([
    getRegion(countryCode),
    listCollections({ fields: "id, handle, title" }),
    getFlashSales(),
  ])

  if (!collections || !region) {
    return null
  }

  return (
    <>
      <Hero />
      <FlashSaleBanner flashSales={flashSales} />
      <div className="py-12">
        <ul className="flex flex-col gap-x-6">
          <FeaturedProducts collections={collections} region={region} />
        </ul>
      </div>
    </>
  )
}
