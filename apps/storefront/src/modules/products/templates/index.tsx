import React, { Suspense } from "react"
import Image from "next/image"

import ProductActions from "@modules/products/components/product-actions"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import KelanaMascot from "@modules/common/components/kelana-mascot"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

import ProductActionsWrapper from "./product-actions-wrapper"
import { RatingStars } from "@modules/products/components/product-reviews/rating-stars"
import { ProductReviews } from "@modules/products/components/product-reviews"
import { ProductReview } from "@lib/data/reviews"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: HttpTypes.StoreProductImage[]
  customer: HttpTypes.StoreCustomer | null
  reviewsData: {
    reviews: ProductReview[]
    average_rating: number
    total_reviews: number
  }
  hasCompletedPurchase: boolean
}

const FLAVOR_KEYS = [
  { key: "manis", label: "Manis" },
  { key: "asam", label: "Asam" },
  { key: "pahit", label: "Pahit" },
  { key: "body", label: "Body" },
]

const readText = (meta: Record<string, unknown>, key: string) => {
  const value = meta[key]
  return typeof value === "string" && value.trim() ? value.trim() : null
}

const readScore = (meta: Record<string, unknown>, key: string) => {
  const value = meta[key]
  if (value === undefined || value === null || value === "") {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? Math.min(100, Math.max(0, parsed)) : null
}

const readMeta = (product: HttpTypes.StoreProduct) => {
  const meta = (product.metadata ?? {}) as Record<string, unknown>

  return {
    origin: readText(meta, "asal"),
    altitude: readText(meta, "ketinggian"),
    notes: (readText(meta, "catatan_rasa") ?? "")
      .split(",")
      .map((note) => note.trim())
      .filter(Boolean),
    scores: FLAVOR_KEYS.map((flavor) => ({
      label: flavor.label,
      value: readScore(meta, flavor.key),
    })).filter(
      (flavor): flavor is { label: string; value: number } =>
        flavor.value !== null
    ),
  }
}

const FlavorProfile = ({ product }: { product: HttpTypes.StoreProduct }) => {
  const { origin, altitude, notes, scores } = readMeta(product)

  if (!origin && !altitude && !notes.length && !scores.length) {
    return null
  }

  return (
    <section
      className="rounded-[2rem] border border-ui-border-base bg-white p-8 small:p-12"
      data-testid="flavor-profile"
    >
      <style>{`
        @keyframes kelana-bar {
          from { width: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-kelana-bar] { animation: none !important; }
        }
      `}</style>

      <div className="grid gap-10 small:grid-cols-2 small:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-kelana-olive">
            Profil rasa
          </span>
          {origin && (
            <h2 className="mt-4 text-3xl font-bold leading-tight text-kelana-ink small:text-4xl">
              {origin}
            </h2>
          )}
          {altitude && (
            <p className="mt-2 text-sm text-ui-fg-subtle">
              Ditanam di {altitude}
            </p>
          )}
          {notes.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {notes.map((note) => (
                <span
                  key={note}
                  className="rounded-full bg-kelana-olive/10 px-3 py-1 text-xs font-semibold text-kelana-olive-dark"
                >
                  {note}
                </span>
              ))}
            </div>
          )}
        </div>

        {scores.length > 0 && (
          <div className="flex flex-col gap-5">
            {scores.map((flavor) => (
              <div key={flavor.label}>
                <div className="flex justify-between text-xs font-medium uppercase tracking-widest text-ui-fg-subtle">
                  <span>{flavor.label}</span>
                  <span>{flavor.value}%</span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-kelana-ivory">
                  <div
                    data-kelana-bar
                    className="h-full rounded-full bg-kelana-olive"
                    style={{
                      width: `${flavor.value}%`,
                      animation: "kelana-bar 900ms ease-out both",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
  images,
  customer,
  reviewsData,
  hasCompletedPurchase,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  const { origin, altitude, notes, scores } = readMeta(product)
  const hasFlavor = !!(origin || altitude || notes.length || scores.length)

  const gallery = images ?? []
  const mainImage = gallery[0]?.url
  const extraImages = gallery.slice(1)

  return (
    <>
      <div className="content-container pt-8 pb-6 small:pt-10 small:pb-10">
        <div className="mx-auto w-full max-w-[996px]">
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="inline-flex max-w-full items-center gap-x-2 rounded-full border border-ui-border-base bg-white/70 px-4 py-2 text-sm text-ui-fg-subtle">
              <li className="shrink-0">
                <LocalizedClientLink
                  href="/"
                  className="transition-colors hover:text-kelana-olive"
                >
                  Beranda
                </LocalizedClientLink>
              </li>
              <li aria-hidden className="shrink-0 text-ui-fg-muted">
                ›
              </li>
              <li className="shrink-0">
                <LocalizedClientLink
                  href="/store"
                  className="transition-colors hover:text-kelana-olive"
                >
                  Katalog
                </LocalizedClientLink>
              </li>
              <li aria-hidden className="shrink-0 text-ui-fg-muted">
                ›
              </li>
              <li
                className="min-w-0 truncate font-semibold text-kelana-ink"
                aria-current="page"
              >
                {product.title}
              </li>
            </ol>
          </nav>

          <div
            className="grid gap-10 small:grid-cols-[minmax(0,440px)_minmax(0,500px)] small:items-start small:gap-14"
            data-testid="product-container"
          >
            <div className="flex flex-col gap-6 small:sticky small:top-24">
              <div className="relative w-full max-w-[440px]">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 translate-x-3 translate-y-3 rounded-2xl bg-amber-900/10"
                />

                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-stone-100 border border-stone-200 shadow-sm">
                  {mainImage && (
                    <Image
                      src={mainImage}
                      alt={product.title ?? "Foto produk"}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 440px"
                      className="object-cover"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/40 to-transparent" />

                  {origin && (
                    <div className="pointer-events-none absolute left-4 top-4 rounded-xl bg-white/90 backdrop-blur-sm px-4 py-2 text-stone-900 shadow-sm border border-stone-100">
                      <p className="text-[10px] uppercase tracking-widest text-stone-500 font-semibold">
                        Asal
                      </p>
                      <p className="text-sm font-bold">{origin}</p>
                    </div>
                  )}
                  {altitude && (
                    <div className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-amber-900 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-white shadow-sm">
                      {altitude}
                    </div>
                  )}
                </div>

                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-3 -top-7 rotate-6 rounded-full bg-amber-50 p-1.5 shadow-md ring-2 ring-white small:-right-5"
                >
                  <KelanaMascot size={60} animated />
                </div>
              </div>

              {extraImages.length > 0 && (
                <div className="grid max-w-[440px] grid-cols-3 gap-4">
                  {extraImages.map((image, index) =>
                    image.url ? (
                      <div
                        key={image.id ?? index}
                        className="relative aspect-square overflow-hidden rounded-2xl bg-stone-100 border border-stone-200 shadow-sm"
                      >
                        <Image
                          src={image.url}
                          alt={`${product.title ?? "Foto produk"} ${index + 2}`}
                          fill
                          sizes="200px"
                          className="object-cover"
                        />
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-y-8">
              <div id="product-info" className="flex flex-col gap-y-4">
                {product.collection && (
                  <LocalizedClientLink
                    href={`/collections/${product.collection.handle}`}
                    className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-800 hover:text-amber-950"
                  >
                    {product.collection.title}
                  </LocalizedClientLink>
                )}

                <h1
                  className="text-3xl font-bold leading-tight text-stone-900 small:text-4xl"
                  data-testid="product-title"
                >
                  {product.title}
                </h1>

                <div className="mt-1">
                  <RatingStars rating={reviewsData.average_rating} totalReviews={reviewsData.total_reviews} size="sm" />
                </div>

                {product.description && (
                  <p
                    className="whitespace-pre-line text-base leading-relaxed text-stone-600"
                    data-testid="product-description"
                  >
                    {product.description}
                  </p>
                )}

                {notes.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {notes.map((note) => (
                      <span
                        key={note}
                        className="rounded-full border border-amber-900/30 bg-amber-50/50 px-3.5 py-1 text-xs font-semibold text-amber-900"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm small:p-8">
                <Suspense
                  fallback={
                    <ProductActions
                      disabled={true}
                      product={product}
                      region={region}
                    />
                  }
                >
                  <ProductActionsWrapper id={product.id} region={region} />
                </Suspense>
              </div>

              <ProductTabs product={product} />
            </div>
          </div>

          {hasFlavor && (
            <div className="mt-10 small:mt-14">
              <FlavorProfile product={product} />
            </div>
          )}

          <div className="mt-10 small:mt-14">
            <ProductReviews
              productId={product.id}
              initialReviews={reviewsData.reviews}
              initialAverageRating={reviewsData.average_rating}
              initialTotalReviews={reviewsData.total_reviews}
              customer={customer}
              countryCode={countryCode}
              hasCompletedPurchase={hasCompletedPurchase}
            />
          </div>
        </div>
      </div>

      <div
        className="content-container my-16 small:my-24"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate