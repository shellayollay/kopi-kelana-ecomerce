"use client"

import { useEffect, useRef, useState } from "react"
import type { MouseEvent } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

const ACCENT = "#E8B86D"

const origins = [
  {
    id: "gayo",
    name: "Gayo",
    region: "Aceh",
    altitude: "1.200–1.600 mdpl",
    bg: "#5A3A26",
    accent: ACCENT,
    notes: ["Fruity", "Herbal", "Body medium"],
    flavor: [
      { label: "Manis", value: 65 },
      { label: "Asam", value: 55 },
      { label: "Pahit", value: 40 },
      { label: "Body", value: 60 },
    ],
  },
  {
    id: "toraja",
    name: "Toraja",
    region: "Sulawesi Selatan",
    altitude: "1.400–1.900 mdpl",
    bg: "#4A2C22",
    accent: ACCENT,
    notes: ["Rempah", "Earthy", "Manis pekat"],
    flavor: [
      { label: "Manis", value: 75 },
      { label: "Asam", value: 35 },
      { label: "Pahit", value: 55 },
      { label: "Body", value: 80 },
    ],
  },
  {
    id: "kintamani",
    name: "Kintamani",
    region: "Bali",
    altitude: "1.200–1.600 mdpl",
    bg: "#6B4423",
    accent: ACCENT,
    notes: ["Citrus", "Fruity", "Cerah"],
    flavor: [
      { label: "Manis", value: 60 },
      { label: "Asam", value: 85 },
      { label: "Pahit", value: 25 },
      { label: "Body", value: 40 },
    ],
  },
  {
    id: "bajawa",
    name: "Bajawa",
    region: "Flores, NTT",
    altitude: "1.200–1.700 mdpl",
    bg: "#3F2A20",
    accent: ACCENT,
    notes: ["Cokelat", "Kacang", "Floral"],
    flavor: [
      { label: "Manis", value: 70 },
      { label: "Asam", value: 45 },
      { label: "Pahit", value: 50 },
      { label: "Body", value: 65 },
    ],
  },
]

const marqueeWords = [
  "Gayo",
  "Toraja",
  "Kintamani",
  "Bajawa",
  "Single Origin",
  "Roasted Fresh",
]

type HeroBannerCms = {
  badge: string
  title: string
  subtitle: string
  ctaLabel: string
  ctaHref: string
}

const DEFAULT_HERO: HeroBannerCms = {
  badge: "Jelajah rasa Nusantara",
  title: "Satu kopi, satu perjalanan.",
  subtitle:
    "Pilih daerah di samping, lalu rasakan karakter kopinya sebelum kamu membeli.",
  ctaLabel: "Belanja Kopi",
  ctaHref: "/store",
}

const Hero = () => {
  const [activeId, setActiveId] = useState(origins[0].id)
  const [hero, setHero] = useState<HeroBannerCms>(DEFAULT_HERO)
  const sectionRef = useRef<HTMLElement>(null)
  const active = origins.find((o) => o.id === activeId) ?? origins[0]

  useEffect(() => {
    const baseUrl = (
      process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
    ).replace(/\/+$/, "")
    const pubKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

    fetch(`${baseUrl}/store/cms`, {
      headers: pubKey ? { "x-publishable-api-key": pubKey } : undefined,
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return
        const firstBanner =
          Array.isArray(data.heroBanners) && data.heroBanners.length > 0
            ? data.heroBanners[0]
            : null

        setHero({
          badge: data.heroBadge || DEFAULT_HERO.badge,
          title: firstBanner?.title || data.heroTitle || DEFAULT_HERO.title,
          subtitle:
            firstBanner?.subtitle ||
            data.heroSubtitle ||
            DEFAULT_HERO.subtitle,
          ctaLabel:
            firstBanner?.ctaLabel ||
            data.heroButtonText ||
            DEFAULT_HERO.ctaLabel,
          ctaHref:
            firstBanner?.ctaHref ||
            data.heroButtonLink ||
            DEFAULT_HERO.ctaHref,
        })
      })
      .catch(() => {
        // Tetap gunakan DEFAULT_HERO jika endpoint CMS tidak terjangkau
      })
  }, [])

  const handleMove = (e: MouseEvent<HTMLElement>) => {
    const el = sectionRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`)
    el.style.setProperty("--my", `${e.clientY - rect.top}px`)
  }

  return (
    <div className="content-container pt-10 small:pt-14 pb-4">
      <style>{`
        @keyframes kelana-rise {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: none; }
        }
        @keyframes kelana-marquee {
          to { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-kelana-anim] { animation: none !important; }
        }
      `}</style>

      <section
        ref={sectionRef}
        onMouseMove={handleMove}
        className="relative overflow-hidden rounded-[2rem] text-kelana-ivory transition-colors duration-700"
        style={{ backgroundColor: active.bg }}
      >
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{
            background: `radial-gradient(520px circle at var(--mx, 70%) var(--my, 30%), ${active.accent}33, transparent 60%)`,
          }}
        />

        <div className="relative grid gap-12 px-8 py-16 small:grid-cols-2 small:items-center small:px-16 small:py-24">
          <div className="flex flex-col items-start gap-6">
            <span className="rounded-full border border-kelana-ivory/30 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.25em]">
              {hero.badge}
            </span>
            <h1 className="text-5xl font-bold leading-[1.05] small:text-7xl">
              {hero.title}
            </h1>
            <p className="max-w-md text-base text-kelana-ivory/75 small:text-lg">
              {hero.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <LocalizedClientLink
                href={hero.ctaHref}
                className="rounded-full bg-kelana-ivory px-8 py-3.5 text-sm font-semibold text-kelana-ink transition-transform hover:scale-105"
              >
                {hero.ctaLabel}
              </LocalizedClientLink>
              <LocalizedClientLink
                href="/store"
                className="text-sm font-medium underline-offset-4 hover:underline"
              >
                Lihat semua produk →
              </LocalizedClientLink>
            </div>
          </div>

          <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md small:p-8">
            <div className="flex flex-wrap gap-2">
              {origins.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setActiveId(o.id)}
                  aria-pressed={o.id === activeId}
                  className={
                    o.id === activeId
                      ? "rounded-full bg-kelana-ivory px-4 py-2 text-sm font-semibold text-kelana-ink transition-all"
                      : "rounded-full border border-white/30 px-4 py-2 text-sm font-medium transition-all hover:bg-white/10"
                  }
                >
                  {o.name}
                </button>
              ))}
            </div>

            <div
              key={active.id}
              data-kelana-anim
              style={{ animation: "kelana-rise 600ms cubic-bezier(.2,.8,.2,1)" }}
            >
              <h2 className="mt-8 text-6xl font-bold leading-none small:text-8xl">
                {active.name}
              </h2>
              <p className="mt-3 text-sm text-kelana-ivory/70">
                {active.region} · {active.altitude}
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-4">
              {active.flavor.map((f) => (
                <div key={f.label}>
                  <div className="flex justify-between text-xs font-medium uppercase tracking-widest text-kelana-ivory/80">
                    <span>{f.label}</span>
                    <span>{f.value}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        width: `${f.value}%`,
                        backgroundColor: active.accent,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {active.notes.map((n) => (
                <span
                  key={n}
                  className="rounded-full px-3 py-1 text-xs font-semibold text-kelana-ink transition-colors duration-700"
                  style={{ backgroundColor: active.accent }}
                >
                  {n}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 overflow-hidden border-y border-ui-border-base py-4">
        <div
          data-kelana-anim
          className="flex w-max"
          style={{ animation: "kelana-marquee 30s linear infinite" }}
        >
          {[0, 1].map((i) => (
            <div key={i} className="flex shrink-0 items-center gap-8 pr-8">
              {marqueeWords.map((w) => (
                <span
                  key={`${i}-${w}`}
                  className="flex items-center gap-8 text-2xl font-bold uppercase tracking-widest text-kelana-ink/80"
                >
                  {w}
                  <span className="text-kelana-olive">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Hero
